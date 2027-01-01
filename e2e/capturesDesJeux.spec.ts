import { test, expect, chromium, type Locator, type BrowserContext, type Page } from '@playwright/test';
import AdmZip from 'adm-zip';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, ongletDeLaFiche, type GmOsLance } from './lancerGmOs';
import { PERSONNAGES_DES_JEUX, PRETRESSE_DE_WARHAMMER, SORCIER_DE_WARHAMMER, type PersonnageDeDemonstration } from './personnagesDesJeux';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useRessourcesDeTableStore } from '../src/modules/table/useRessourcesDeTableStore';
import type { useCombatStore } from '../src/modules/combat/useCombatStore';
import type { useDiceStore } from '../src/stores/useDiceStore';
import type { CurrentView } from '../src/types/campaign.types';
import { PORT_FICHES_PAR_DEFAUT } from '../electron/portsDeGmOs';

/**
 * **Les captures du manuel des jeux** — demandé par David le 2026-10-13 : *« un
 * manuel utilisateur avec les différentes options propres à certains drivers
 * (Cabale, Fiel… pour NOC), Impulsion, Menace dans Dune ou Star Trek »*.
 *
 * Les pilotes sont lus là où David les exporte (`Export Dirvers/`, ou
 * `GMOS_PILOTES_DES_JEUX`), chargés dans
 * une instance JETABLE avec des campagnes et des personnages **fictifs**, et
 * seules les images sortent du profil de test. Certains exports sont versionnés
 * à sa demande explicite du 19/10/2026. Sans pilote exporté, le scénario s'arrête : il n'y
 * a rien d'honnête à photographier.
 *
 * Régénérer, après un pilote nouveau ou amélioré (construction à jour d'abord) :
 *
 *   npm run build
 *   npx playwright test e2e/capturesDesJeux.spec.ts
 *
 * Les images vont dans `documentation/User Guides/captures/` (préfixe `jeu-`), en JPEG,
 * à côté de celles des autres guides : l'aide intégrée les résout depuis là.
 *
 * LCARS (16/10) : les captures du module dans le vrai Hub sont produites par
 * `e2e/modulesDuJeuStarTrek.spec.ts`, sur son pilote fictif et deux navigateurs.
 * Elles sortent dans `scratch/lcars-natif/jeu-star-trek-lcars-*.jpg`, puis sont
 * relues et copiées dans le manuel. Ce parcours ne lit aucun pilote personnel.
 * Alien A8 (22/10) : `e2e/modulesDuJeuAlien.spec.ts`, scénario A8, capture les deux
 * accessoires réels dans `scratch/modules-du-jeu-e2e/jeu-alien-a8-*.jpg`, puis relecture
 * et copie dans le manuel. Le pilote 1.8.0 conserve les mécaniques et champs A0–A7.
 * NOC M1/M2 (28/11) : les captures des vrais composants hors ligne se reproduisent avec
 * `node outils/noc/administration/capturer.mjs` et `node outils/noc/sources/capturer.mjs`.
 * Les PNG du manuel sont étiquetés hors ligne ; import Electron, persistance réelle et Hub
 * réseau restent à essayer selon `output/modules-noc/sources/LIRE-MOI.md`.
 * NOC M3 (28/11) : `node outils/noc/archives/capturer.mjs`, document large et registre
 * repliable, seize captures hors ligne avec une image de recette. Recette Electron/Hub
 * séparée dans `output/modules-noc/archives/LIRE-MOI.md`.
 * NOC M4 (29/11) : `node outils/noc/eveil/capturer.mjs`, trois onglets, création financée
 * puis réalisée et copies ciblées. Seize captures des composants réels hors ligne ;
 * import Electron et vrai Hub séparés dans `output/modules-noc/eveil/LIRE-MOI.md`.
 * Pendragon PDR-M4 à M6 (03/12) : recette-m456.mjs avec le même chargeur, puis capturer-m456.mjs ;
 * 32 captures de composants hors ligne, dont festins, mêmes quatre largeurs et deux rôles.
 * Les bilans/reprises ont leurs tests d’hôte et de ports natifs ; essai Electron/Hub attendu.
 * Pendragon PDR-M1 à M3 (03/12) : les six vues des vrais composants sont rendues hors ligne par
 * `node --import ./outils/campagnes-de-recette/charger-typescript.mjs outils/pendragon/modules/preparer-recette.mjs`,
 * puis `node outils/pendragon/modules/capturer.mjs` (24 captures, 360 à 1440 px, aucune ressource distante).
 * Le manuel les nomme `jeu-pendragon-*-hors-ligne.png`. Import Electron/Hub physique et aller-retour
 * .gmos restent à essayer, séparément des captures historiques 2.2.0 de ce scénario.
 */

const ICI = path.dirname(fileURLToPath(import.meta.url));
const PILOTES = path.resolve(process.env.GMOS_PILOTES_DES_JEUX ?? path.join(ICI, '..', 'Export Dirvers'));
const SORTIE = path.resolve(process.env.GMOS_SORTIE_CAPTURES_JEUX
    ?? path.join(ICI, '..', 'documentation', 'User Guides', 'captures'));
const DEMO = path.join(ICI, 'donnees', 'campagne-de-demo.json');

/** Ce qu'on met en scène pour un jeu — le personnage commun aux captures, et les scènes propres au jeu. */
interface MiseEnScene extends PersonnageDeDemonstration {
    /**
     * Les scènes propres à un jeu, jouées après les communes — les gestes des
     * Héros de NOC, la Fortune de Cthulhu Hack, le Brisé de Blade Runner
     * (2026-10-16). Chacune ne photographie que ce que le pilote déclare.
     */
    scenes?: (c: ContexteDeScene) => Promise<void>;
}

/** Ce qu'une scène propre à un jeu reçoit pour jouer. */
interface ContexteDeScene { pilote: Pilote; campagne: string; personnage: string; nom: string }

/** Les scènes propres à chaque jeu, par dossier du corpus. */
const SCENES_DES_JEUX: Record<string, (c: ContexteDeScene) => Promise<void>> = {
    'delta-green': c => scenesDeDeltaGreen(c),
    'vampire': c => scenesDeVampire(c),
    'noc': c => scenesDeNoc(c),
    'dune': c => scenesDeDune(c),
    'star-trek': c => scenesDeStarTrek(c),
    'alien': c => scenesDAlien(c),
    'blade-runner': c => scenesDeBladeRunner(c),
    'nephilim': c => scenesDeNephilim(c),
    'cthulhu hack': c => scenesDeCthulhuHack(c),
    'symbaroum': c => scenesDeSymbaroum(c),
    'barbarian': c => scenesDeBarbarians(c),
    'arkeos': c => scenesDArkeos(c),
    'penombre': c => scenesDePenombre(c),
    'pendragon': c => scenesDePendragon(c),
    'traveller': c => scenesDeTraveller(c),
    'argyropee': c => scenesDArgyropee(c),
    'runequest': c => scenesDeRuneQuest(c),
    'degenesis': c => scenesDeDegenesis(c),
    'coc': c => scenesDeCoc(c),
    'shadowrun-anarchy': c => scenesDeShadowrun(c),
    'crime': c => scenesDeCrimes(c),
    'reves de dragons': c => sceneArchetypeRdd(c),
    'torg': c => scenesDeTorg(c),
    'warhammer': c => scenesDeWarhammer(c),
};

const MISES_EN_SCENE: MiseEnScene[] = PERSONNAGES_DES_JEUX.map(p => ({ ...p, scenes: SCENES_DES_JEUX[p.corpusId] }));

interface Seuil { aPartirDe: number; label: string; etat?: string }
interface Pilote {
    gameDriver: {
        id: string; name: string; corpusId?: string; templateId: string; ressourcesDeTable?: unknown[]; ficheDeGroupe?: unknown;
        combat?: { casesDeSante?: { nombre: number; seuils?: Seuil[]; libelle?: string; champ?: string }; initiative?: { mode?: string } };
    };
    sheetTemplate?: { id: string; reglesDeFiche?: 'rdd-231' };
}

/**
 * La santé en cases d'un personnage fictif, déjà entamée — la forme que
 * `HealthInterpreter` écrit pour un jeu qui déclare ses cases (NOC).
 */
function santeEnCases(cases: NonNullable<NonNullable<Pilote['gameDriver']['combat']>['casesDeSante']>, cochees: number) {
    const seuils = [...(cases.seuils ?? [])].sort((a, b) => a.aPartirDe - b.aPartirDe);
    const atteint = seuils.filter(s => cochees >= s.aPartirDe).pop();
    return {
        type: 'boxes',
        data: {
            boxes: Array.from({ length: cases.nombre }, (_, i) => ({
                label: seuils.filter(s => i + 1 >= s.aPartirDe).pop()?.label ?? '', filled: i < cochees,
            })),
            seuils, libelle: cases.libelle, champ: cases.champ,
        },
        state: atteint?.etat ?? (cochees > 0 ? 'scratched' : 'healthy'),
        badges: [],
    };
}

function lireLesPilotes(): Pilote[] {
    if (!fs.existsSync(PILOTES)) return [];
    return fs.readdirSync(PILOTES)
        .filter(n => n.endsWith('.gmos-driver'))
        .map(n => JSON.parse(new AdmZip(path.join(PILOTES, n)).readAsText('state.json')) as Pilote);
}

const PILOTES_LUS = lireLesPilotes();
const JEUX = MISES_EN_SCENE
    .map(m => ({ mise: m, pilote: PILOTES_LUS.find(p => p.gameDriver.corpusId === m.corpusId) }))
    .filter((j): j is { mise: MiseEnScene; pilote: Pilote } => !!j.pilote);

const campagneDe = (slug: string) => `demo-jeu-${slug}`;
const personnageDe = (slug: string) => `demo-pj-${slug}`;
const JOUEUR = 'demo-joueur-des-jeux';

/** La semence : la campagne de démonstration, plus une campagne fictive par jeu. */
function ecrireLaSemence(): string {
    const semence = JSON.parse(fs.readFileSync(DEMO, 'utf8'));
    const s = semence.modules.sessionOS;
    for (const { mise, pilote } of JEUX) {
        s.campaigns.push({
            id: campagneDe(mise.slug), name: `Démo · ${pilote.gameDriver.name}`, system: pilote.gameDriver.id,
            description: 'Campagne fictive du manuel des jeux.', activeLocationIds: [],
            ...(mise.groupe ? { groupe: { sheetData: mise.groupe } } : {}),
        });
        s.customGameDrivers.push(pilote.gameDriver);
        if (pilote.sheetTemplate) s.customSheetTemplates.push(pilote.sheetTemplate);
    }
    s.players.push({
        id: JOUEUR, realName: 'Joueuse de démonstration', avatarUrl: '', isOnline: false,
        characters: JEUX.map(({ mise, pilote }) => {
            const cases = pilote.gameDriver.combat?.casesDeSante;
            const avecCases = cases && mise.casesCochees !== undefined;
            return {
                id: personnageDe(mise.slug), name: mise.personnage, portraitUrl: '',
                campaignId: campagneDe(mise.slug), templateId: pilote.gameDriver.templateId,
                systemId: pilote.gameDriver.id,
                ...(mise.corpusId === 'reves de dragons' ? { hp: 12, maxHp: 12 } : {}),
                sheetData: avecCases && cases.champ ? { ...mise.sheetData, [cases.champ]: mise.casesCochees } : mise.sheetData,
                ...(avecCases ? { healthSystem: santeEnCases(cases, mise.casesCochees!) } : {}),
            };
        }),
    });
    const chemin = path.join(os.tmpdir(), `gmos-semence-des-jeux-${process.pid}.json`);
    fs.writeFileSync(chemin, JSON.stringify(semence));
    return chemin;
}

type Fenetre = {
    useSessionOSStore: typeof useSessionOSStore;
    useRessourcesDeTableStore: typeof useRessourcesDeTableStore;
    useCombatStore: typeof useCombatStore;
    useDiceStore: typeof useDiceStore;
};

let gmos: GmOsLance;
let stockageTabletteAlien: Awaited<ReturnType<BrowserContext['storageState']>> | undefined;

test.describe.configure({ mode: 'serial' });
test.skip(JEUX.length === 0, `aucun pilote exporté dans « ${PILOTES} » — rien d'honnête à photographier`);

test.beforeAll(async () => {
    test.setTimeout(60_000);
    fs.mkdirSync(SORTIE, { recursive: true });
    gmos = await lancerGmOs({
        semence: ecrireLaSemence(),
        /*
          L'instance jetable part d'un corpus VIDE : sans les correspondances, la
          Cabale s'afficherait « sans correspondance ». On y copie, pour chaque
          jeu photographié, sa table (`fiche/`) et sa peau (`theme/`) — jamais
          ses règles, que rien ici ne lit.
        */
        preparerLeProfil: profil => {
            if (JEUX.some(({ mise }) => mise.corpusId === 'noc')) {
                const cible = path.join(profil, 'corpus', 'fiches');
                fs.mkdirSync(cible, { recursive: true });
                fs.copyFileSync(path.join(ICI, '..', 'docs', 'fiches', 'Character_Sheet_Manager.html'), path.join(cible, 'Character_Sheet_Manager.html'));
            }
            for (const { mise } of JEUX) {
                // Alien remplit son catalogue d'équipement depuis ses fiches relues (§ 203, 02/11/2026) :
                // il emporte aussi ses règles, son sommaire et son supplément.
                const dossiers = mise.corpusId === 'alien' ? ['fiche', 'theme', 'rules', 'index', 'supplements'] : ['fiche', 'theme', 'sorts'];
                for (const dossier of dossiers) {
                    const source = path.join(ICI, '..', 'docs', 'systems', mise.corpusId, dossier);
                    if (fs.existsSync(source)) {
                        fs.cpSync(source, path.join(profil, 'corpus', 'systems', mise.corpusId, dossier), { recursive: true });
                    }
                }
            }
        },
    });
    await attendreLHydratation(gmos);
    const fenetre = await gmos.application.browserWindow(gmos.fenetre);
    await fenetre.evaluate(w => { w.unmaximize(); w.setContentSize(1440, 900); });
    await fenetre.evaluate(w => w.webContents.setAudioMuted(true));
    await expect(gmos.fenetre.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 15_000 });
});

test.afterAll(async () => { await gmos?.fermer(); });

async function photographier(cible: Locator, nom: string): Promise<void> {
    await gmos.fenetre.waitForTimeout(500);
    if (nom.startsWith('jeu-torg-')) {
        // Les paquets fictifs n'embarquent aucune carte commerciale. Seules leurs
        // illustrations sont remplacées pour la photo ; état et gestes restent réels.
        await cible.locator('img').evaluateAll(images => {
            const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="250" height="350"><rect width="250" height="350" fill="#1c3e49"/><rect x="10" y="10" width="230" height="330" fill="none" stroke="#c7b878"/><text x="125" y="165" text-anchor="middle" fill="#e2d3a2" font-size="20">TORG</text><text x="125" y="195" text-anchor="middle" fill="#e2d3a2" font-size="14">Exemple du manuel</text></svg>';
            for (const img of images) if (img.getAttribute('src')?.includes('/decks/torg/')) img.setAttribute('src', `data:image/svg+xml,${encodeURIComponent(svg)}`);
        });
        await cible.locator('img').evaluateAll(images => Promise.all(images.map(img => img instanceof HTMLImageElement ? img.decode().catch(() => {}) : undefined)));
    }
    // En pixels CSS : la fenêtre peut passer sur un écran à l'échelle 2, et la capture doublerait (24/10).
    await cible.screenshot({ path: path.join(SORTIE, `${nom}.jpg`), type: 'jpeg', quality: 82, animations: 'disabled', caret: 'hide', scale: 'css' });
}

/**
 * Ouvre une vue ; sur une fiche, l'onglet demandé — « Lancer un test » par
 * défaut, puisque presque toutes les scènes photographient le panneau de jet
 * (dans son onglet depuis le 2026-10-22). Rien n'est cliqué si la fiche ne
 * propose pas cet onglet : un Voyageur pas encore repris n'a pas de test.
 */
async function vue(campagne: string, v: CurrentView, selection?: { joueur: string; personnage: string }, onglet = 'Lancer un test'): Promise<void> {
    await ouvrirLeModule(gmos, 'Tableau de Bord');
    await gmos.fenetre.evaluate(({ campagne, v, selection }) => {
        const s = (window as unknown as Fenetre).useSessionOSStore.getState();
        s.setActiveCampaign(campagne);
        if (selection) { s.setSelectedPlayer(selection.joueur); s.setSelectedCharacter(selection.personnage); }
        s.setCurrentView(v);
    }, { campagne, v, selection });
    if (v !== 'players' || !selection) return;
    const onglets = gmos.fenetre.getByRole('tablist', { name: 'Vues de la fiche' });
    if (!await onglets.waitFor({ timeout: 5_000 }).then(() => true, () => false)) return;
    const choisi = onglets.getByRole('tab', { name: onglet, exact: true });
    if (await choisi.count()) await choisi.click();
}

for (const { mise, pilote } of JEUX) {
    test(`${pilote.gameDriver.name}`, async () => {
        // SR-A4/A5/A6 ajoutent trois cartes à photographier avant l’ouverture de la fiche HTML.
        if (['shadowrun-anarchy', 'coc', 'delta-green'].includes(mise.corpusId)) test.setTimeout(120_000);
        // Vampire 2.2.0 (17/11) : le bestiaire au combat et le jet d'un adversaire suivent la fiche HTML.
        if (mise.corpusId === 'vampire') test.setTimeout(240_000);
        // Traveller joue la santé, l'initiative, les radiations, les dégâts et les munitions (TRV-A6, 27/11).
        if (mise.corpusId === 'traveller') test.setTimeout(120_000);
        // Warhammer (31/12) : un coup, puis la fiche HTML dans les deux sens.
        if (mise.corpusId === 'warhammer') test.setTimeout(120_000);
        // Pendragon (03/12) : le tour de combat, le tir, la fiche HTML (un moteur de 53 Mo) et l'écurie.
        if (mise.corpusId === 'pendragon') test.setTimeout(240_000);
        // RuneQuest joue aussi la magie, l'inspiration et les cartes de la fiche depuis RQ-A6 (03/11).
        if (['dune', 'noc', 'runequest', 'degenesis'].includes(mise.corpusId)) test.setTimeout(180_000);
        // Alien et Crimes (C1 à C6) jouent beaucoup de scènes : plus de temps.
        if (['alien','crime','cthulhu hack','star-trek'].includes(mise.corpusId)) test.setTimeout(mise.corpusId === 'alien' ? 360_000 : 240_000);
        const f = gmos.fenetre;
        const campagne = campagneDe(mise.slug);

        if (mise.reserves) {
            await f.evaluate(({ campagne, reserves }) => {
                (window as unknown as Fenetre).useRessourcesDeTableStore.setState(s => ({
                    reserves: { ...s.reserves, [campagne]: reserves },
                }));
            }, { campagne, reserves: mise.reserves });
        }

        // Le bandeau des réserves, en tête du cockpit.
        await vue(campagne, 'cockpit');
        if (pilote.gameDriver.ressourcesDeTable?.some(r=>!r.horsDuBandeau)) {
            await photographier(f.locator('[data-bandeau-des-reserves]').first(), `jeu-${mise.slug}-reserves`);
        }

        // La carte de campagne et sa porte vers la fiche du groupe.
        if (pilote.gameDriver.ficheDeGroupe) {
            const porte = f.getByRole('button', { name: /Fiche du groupe/ });
            await expect(porte).toBeVisible();
            await photographier(f.locator('div.glass-bento', { has: porte }).first(), `jeu-${mise.slug}-carte-de-campagne`);
        }

        // La sélection des modules d'Alien, depuis le pilote réellement importé.
        if (mise.corpusId === 'alien') {
            await f.evaluate(campagne => {
                const s = (window as unknown as Fenetre).useSessionOSStore.getState();
                const systeme = s.campaigns.find(c => c.id === campagne)?.system;
                if (!systeme) throw new Error('Pilote Alien de capture absent.');
                s.setEditingDriverId(systeme);
                s.setCurrentView('driver-editor');
            }, campagne);
            await f.getByRole('button', { name: /Modules du jeu/ }).click();
            const modules = f.getByRole('region', { name: 'Modules du jeu', exact: true });
            await expect(modules).toBeVisible();
            // Une case par module du catalogue compatible avec Alien, cochée ou non selon le pilote : MU/TH/UR,
            // le détecteur, le combat spatial (A9, 23/10) et la colonie (§ 326, 06/12).
            const modulesDuPilote = (pilote.gameDriver as { modulesDuJeu?: { id: string }[] }).modulesDuJeu ?? [];
            await expect(modules.getByRole('checkbox')).toHaveCount(4);
            await photographier(modules, 'jeu-alien-modules');
            await vue(campagne, 'modules-du-jeu');
            await expect(f.locator('[data-hub-consultation="modules-du-jeu-mj"]')).toBeVisible();
            await f.locator('article').filter({ has: f.getByRole('heading', { name: 'MU/TH/UR 6000', exact: true }) }).getByRole('button', { name: 'Ouvrir le pupitre', exact: true }).click();
            await expect(f.getByRole('heading', { name: 'MU/TH/UR · Poste meneur', exact: true })).toBeVisible();
            const fenetreDuPupitre = await gmos.application.browserWindow(f);
            await fenetreDuPupitre.evaluate(w => w.setContentSize(1440, 2200));
            await photographier(f.locator('.gmos-muthur'), 'jeu-alien-pupitre-module');
            await f.locator('article').filter({ has: f.getByRole('heading', { name: 'Détecteur de mouvement', exact: true }) }).getByRole('button', { name: 'Ouvrir le pupitre', exact: true }).click();
            await expect(f.locator('.gmos-detecteur')).toBeVisible();
            await f.getByRole('button', { name: 'Démarrer le scan', exact: true }).click();
            await expect(f.getByRole('button', { name: 'Arrêter le scan', exact: true })).toBeVisible();
            await photographier(f.locator('.gmos-detecteur'), 'jeu-alien-detecteur-mj');
            // § 326 (06/12/2026) : la colonie de Building Better Worlds, fondée puis à la phase 2 d'une fin de Cycle.
            if (modulesDuPilote.some(m => m.id === 'alien-colonie')) await sceneDeLaColonie(f);
            await f.getByRole('button', { name: 'Tout couper', exact: true }).click();
            await fenetreDuPupitre.evaluate(w => w.setContentSize(1440, 900));
        }

        // Le panneau de jet de la fiche, composantes retenues.
        if (!mise.composantes) return;
        await vue(campagne, 'players', { joueur: JOUEUR, personnage: personnageDe(mise.slug) });
        if (pilote.sheetTemplate?.reglesDeFiche === 'rdd-231') {
            const reprise = f.getByRole('region', { name: 'Reprise de la fiche Voyageur' });
            await expect(reprise).toBeVisible();
            // Personnage fictif sans valeurs contradictoires : la reprise reste un geste explicite.
            await reprise.getByRole('button', { name: 'Appliquer la reprise et les calculs' }).click();
            await expect(reprise).toHaveCount(0);
            await ongletDeLaFiche(f, 'Lancer un test');
        }
        // § 322 (06/12/2026) : l'icône d'une notion de jeu devant le libellé du champ qui la déclare.
        const champsAIcone = (pilote.sheetTemplate?.sections ?? []).flatMap(s => s.fields as { id: string; icone?: string }[]).filter(ch => ch.icone);
        if (champsAIcone.length) {
            await ongletDeLaFiche(f, 'Formulaire');
            for (const champ of champsAIcone) {
                const icone = f.locator(`[data-icone-du-champ="${champ.icone}"]:visible`).first();
                await expect(icone).toBeVisible({ timeout: 15_000 });
                const cadre = icone.locator('xpath=ancestor::*[contains(@class,"rounded-xl")][1]');
                await cadre.scrollIntoViewIfNeeded();
                await photographier(cadre, `jeu-${mise.slug}-icone-${champ.icone}`);
            }
            await ongletDeLaFiche(f, 'Lancer un test');
        }
        const panneau = f.locator('[data-panneau-de-jet]').first();
        await expect(panneau).toBeVisible({ timeout: 15_000 });
        for (const [i, champ] of mise.composantes.entries()) {
            await panneau.locator('select').nth(i).selectOption(champ);
        }
        for (let i = 0; i < (mise.desAchetes ?? 0); i++) {
            await panneau.locator('div', { has: f.getByText('Dés', { exact: true }) }).last().locator('button').nth(1).click();
        }
        for (const apport of mise.puiser ?? []) {
            await panneau.getByRole('button', { name: `Un point de plus : ${apport}`, exact: true }).click();
        }
        // Un panneau plus haut que la fenêtre se photographierait coupé : on l'agrandit le temps des deux prises.
        const fenetre = await gmos.application.browserWindow(f);
        await fenetre.evaluate(w => w.setContentSize(1440, 1800));
        // Les cartes de Symbaroum et de Star Trek (2026-10-23) ont leurs propres prises : le jet se photographie seul.
        const sansCartes = ['symbaroum', 'star-trek', 'dune', 'warhammer'].includes(mise.corpusId)
            ? await panneau.evaluateHandle(p => { const st = document.createElement('style'); st.textContent = '[data-panneau-de-jet] > [data-carte-du-jeu] { display: none !important; }'; p.ownerDocument.head.appendChild(st); return st; })
            : null;
        await photographier(panneau, `jeu-${mise.slug}-jet`);

        // « Miser » chez Arkeos (18/12/2026, David : « renomme en Miser ») : aucun dé pour agir.
        await panneau.getByRole('button', { name: /^(Lancer|Miser)$/ }).click();
        await photographier(panneau, `jeu-${mise.slug}-jet-lance`);
        await sansCartes?.evaluate(st => st.remove());
        await fenetre.evaluate(w => w.setContentSize(1440, 900));

        // La fiche du groupe — la Cabale, commune à toute la table.
        if (pilote.gameDriver.ficheDeGroupe) {
            await vue(campagne, 'group-sheet');
            // La table se lit d'abord : sans elle, le bouton de création reste grisé.
            const creer = f.getByRole('button', { name: /Créer une fiche pour/ });
            await expect(creer).toBeEnabled({ timeout: 15_000 });
            await creer.click();
            // Le moteur pèse sept mégaoctets : on attend que la liaison disparaisse.
            await expect(f.getByText(/À quelle fiche relier/)).toHaveCount(0, { timeout: 30_000 });
            await f.waitForTimeout(2_000);
            await photographier(f.locator('body'), `jeu-${mise.slug}-fiche-du-groupe`);
        }

        // La santé en cases, sur la carte de combattant — le PJ entre en combat.
        if (mise.casesCochees !== undefined && pilote.gameDriver.combat?.casesDeSante) {
            await f.evaluate(({ id, nom }) => {
                const combat = (window as unknown as Fenetre).useCombatStore.getState();
                combat.clearCombatants();
                combat.addCombatant({ name: nom, init: 0, isPlayer: true, faction: 'player', statuses: [], sourcePlayerId: id });
            }, { id: personnageDe(mise.slug), nom: mise.personnage });
            if (mise.coup !== undefined) {
                await f.evaluate(({ id, coup }) => {
                    (window as unknown as Fenetre).useSessionOSStore.getState().handleApplyImpact(id, 'pc', { value: coup, type: 'physique' });
                }, { id: personnageDe(mise.slug), coup: mise.coup });
            }
            await ouvrirLeModule(gmos, 'Combat-OS');
            const carte = f.locator('[data-combattant]').first();
            await expect(carte).toBeVisible({ timeout: 15_000 });
            await photographier(carte, `jeu-${mise.slug}-sante`);
        }

        // Le Paquet d'Action : une carte décrite, un Vilain en face, la première carte retournée.
        if (mise.paquetDAction && pilote.gameDriver.combat?.initiative?.mode === 'paquet') {
            const systeme = await f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().campaigns.find(c => c.id === id)?.system ?? '', campagne);
            await f.evaluate(({ systeme, carte }) => {
                const w = window as unknown as Fenetre;
                w.useSessionOSStore.setState(st => ({
                    decks: [...st.decks.filter(d => d.id !== 'capture-action'), {
                        id: 'capture-action', name: 'Paquet d’Action', systemId: systeme, folderPath: 'decks/torg/action',
                        cardCount: 66, format: 'poker', orientation: 'portrait', useDiscard: true, role: 'action',
                        cardMetadata: { 12: { name: 'Carte n° 12', action: carte as never } },
                    }],
                    deckStates: { ...st.deckStates, 'capture-action': { deckId: 'capture-action', remainingIndices: [12], discardedIndices: [], currentCardIndex: null } },
                }));
                w.useCombatStore.getState().addCombatant({ name: 'Gospog', init: 0, isPlayer: false, faction: 'enemy', statuses: [] });
            }, { systeme, carte: mise.paquetDAction });
            const paquet = f.locator('[data-paquet-d-action]').first();
            await expect(paquet).toBeVisible({ timeout: 15_000 });
            await paquet.getByRole('button', { name: 'Retourner la première carte d’Action' }).click();
            await expect(paquet.locator('[data-qui-commence]')).toBeVisible();
            // Les notifications du coup et de la pioche passent par-dessus : on les laisse s'éteindre (3 s).
            await f.waitForTimeout(3_500);
            await photographier(paquet, `jeu-${mise.slug}-paquet-d-action`);

            // Les Cartes du Destin : un Paquet du Destin, une main dont une carte en Réserve.
            const perso = personnageDe(mise.slug);
            await f.evaluate(({ systeme, perso }) => {
                const w = window as unknown as Fenetre;
                w.useSessionOSStore.setState(st => ({
                    decks: [...st.decks.filter(d => d.id !== 'capture-destin'), {
                        id: 'capture-destin', name: 'Paquet du Destin', systemId: systeme, folderPath: 'decks/torg/destin',
                        cardCount: 40, format: 'poker', orientation: 'portrait', useDiscard: true, role: 'destin',
                        cardMetadata: { 3: { name: 'Coup de grâce' }, 5: { name: 'Seconde chance' }, 8: { name: 'Héroïsme' } },
                    }],
                    deckStates: { ...st.deckStates, 'capture-destin': {
                        deckId: 'capture-destin', remainingIndices: [1, 2, 4, 6, 7, 9, 10], discardedIndices: [], currentCardIndex: null,
                        enMain: [
                            { index: 3, porteur: perso, face: 'revelee' },
                            { index: 5, porteur: perso, face: 'revelee', enReserve: true },
                            { index: 8, porteur: perso, face: 'revelee' },
                        ],
                    } },
                }));
            }, { systeme, perso });
            const carteDuHeros = f.locator('[data-combattant]').first();
            await expect(carteDuHeros.locator('[data-actions-approuvees]')).toBeVisible({ timeout: 15_000 });
            await photographier(carteDuHeros, `jeu-${mise.slug}-action-approuvee`);

            await vue(campagne, 'deck-player');
            await f.getByRole('button', { name: 'Paquet du Destin', exact: true }).click();
            await expect(f.locator('[data-gestes-du-destin]')).toBeVisible({ timeout: 15_000 });
            await f.waitForTimeout(3_500);
            await photographier(f.locator('body'), `jeu-${mise.slug}-destin`);
        }

        // Les scènes propres au jeu.
        await mise.scenes?.({ pilote, campagne, personnage: personnageDe(mise.slug), nom: mise.personnage });
    });
}

// ---- Les scènes propres à un jeu — 2026-10-16 ------------------------------

/** Le pilote étendu du livret : ses niveaux d'Archétype sont des champs propres. */
async function sceneArchetypeRdd(c: ContexteDeScene): Promise<void> {
    const etendue = c.pilote.sheetTemplate as { sections?: { id: string }[] } | undefined;
    if (!etendue?.sections?.some(s => s.id === 'archetype_niveaux')) return;
    const f = gmos.fenetre;
    await ecrireLaFiche(c, { archetype_general_craft: 3, archetype_general_sing: 5,
        archetype_general_run: 7, archetype_general_cook: 2, archetype_general_dance: 4 });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage }, 'Formulaire');
    const titre = f.getByRole('heading', { name: 'Archétype — niveaux', exact: true });
    await expect(titre).toBeVisible();
    await titre.evaluate(e => e.scrollIntoView({ block: 'start' }));
    await photographier(f.locator('body'), 'jeu-reves-de-dragons-archetype-formulaire');
}

/** Le PJ seul en combat ; `coup` le fait tomber avant la photo. */
async function entrerEnCombat(c: ContexteDeScene, coup?: number): Promise<Locator> {
    const f = gmos.fenetre;
    await f.evaluate(({ id, nom, coup }) => {
        const w = window as unknown as Fenetre;
        const combat = w.useCombatStore.getState();
        combat.clearCombatants();
        combat.addCombatant({ name: nom, init: 0, isPlayer: true, faction: 'player', statuses: [], sourcePlayerId: id });
        if (coup !== undefined) w.useSessionOSStore.getState().handleApplyImpact(id, 'pc', { value: coup, type: 'physique' });
    }, { id: c.personnage, nom: c.nom, coup });
    await ouvrirLeModule(gmos, 'Combat-OS');
    const carte = gmos.fenetre.locator('[data-combattant]').first();
    await expect(carte).toBeVisible({ timeout: 15_000 });
    return carte;
}

/** Un jet posé dans l'historique du pupitre, puis le pupitre ouvert. */
async function jetAuPupitre(jet: Record<string, unknown>): Promise<void> {
    await gmos.fenetre.evaluate(jet => {
        (window as unknown as Fenetre).useDiceStore.getState().setLastRoll({ ...jet, timestamp: new Date() } as never);
    }, jet);
    await ouvrirLeModule(gmos, 'Dice-OS');
}

/** Le panneau « Dernier jet » du pupitre qui contient cet élément — sans l'historique dessous. */
function panneauDuDernierJet(dedans: Locator): Locator {
    // Le premier ancêtre qui porte le titre « Dernier jet » : le panneau, et lui seul.
    return dedans.locator("xpath=ancestor::*[contains(translate(normalize-space(.), 'DERNIJT', 'dernijt'), 'dernier jet')][1]");
}

/** Un champ de la fiche du PJ, écrit comme le ferait le meneur. */
async function ecrireLaFiche(c: ContexteDeScene, maj: Record<string, unknown>): Promise<void> {
    await gmos.fenetre.evaluate(({ id, maj }) => {
        const s = (window as unknown as Fenetre).useSessionOSStore.getState();
        const joueur = s.players.find(p => p.characters.some(ch => ch.id === id))!;
        for (const [champ, valeur] of Object.entries(maj)) s.updateCharacterSheetData(joueur.id, id, champ, valeur as never);
    }, { id: c.personnage, maj });
}

/**
 * **Vampire V5** (2026-11-17) : Nadia, Dextérité 3 + Mêlée 2 (Couteaux), Soif 2, contre une
 * difficulté Délicate (4). Les dés de l'exemple de David (p. 206) : une paire de 10 dont un de Soif,
 * le triomphe brutal ; la Volonté relance le 10 ordinaire et les deux échecs ; puis un test
 * d'Exaltation raté, et la fiche HTML reliée.
 */
async function scenesDeVampire(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    // Les dés imposés, dans l'ordre où le moteur les tire : la face v d'un d10 vaut (v − 1) / 10.
    const desImposes = async (des: number[], action: () => Promise<void>) => {
        await f.evaluate(d => {
            const w = window as unknown as { __hasardVampire?: () => number };
            w.__hasardVampire = Math.random;
            const file = d.map(v => (v - 1) / 10 + 0.05);
            Math.random = () => (file.length ? file.shift()! : 0.5);
        }, des);
        try { await action(); } finally {
            await f.evaluate(() => { Math.random = (window as unknown as { __hasardVampire: () => number }).__hasardVampire; });
        }
    };
    const soifDeNadia = () => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState()
        .players.flatMap(p => p.characters).find(ch => ch.id === id)?.sheetData, c.personnage);

    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('dexterite');
    await panneau.locator('select').nth(1).selectOption('melee');
    const preparation = panneau.locator('[data-preparation-vampire]');
    await preparation.getByRole('button', { name: 'Délicate (4)', exact: true }).click();
    await preparation.getByLabel(/Spécialité \(\+1 dé\)/).check();
    await expect(preparation.locator('[data-composition-vampire]')).toContainText('= 6 dés, dont 2 de Soif (Soif 2)');
    await photographier(preparation, 'jeu-vampire-preparation');

    // Quatre dés ordinaires puis deux de Soif : 10, 7, 3, 2 et 10, 4 — cinq réussites, triomphe brutal.
    await desImposes([10, 7, 3, 2, 10, 4], () => panneau.getByRole('button', { name: 'Lancer', exact: true }).click());
    await expect(panneau.getByText('Triomphe brutal', { exact: true }).first()).toBeVisible();
    await photographierLePanneau(panneau, 'jeu-vampire-triomphe-brutal');

    // La Volonté relance le 10 ordinaire et les deux échecs : 3, 8 et 7 — quatre réussites, plus de critique.
    const relance = panneau.locator('[data-relance-vampire]');
    await relance.getByRole('button', { name: '10', exact: true }).click();
    await desImposes([3, 8, 7], () => relance.getByRole('button', { name: /Relancer 3 dés/ }).click());
    await expect(panneau.locator('[data-suites-vampire]')).toContainText('Relancé par la Volonté (3 dés)');
    // 2.1.0 : la dépense se note « / » sur la jauge de Volonté (p. 126) ; les cases sans « X » restent cinq.
    await expect.poll(async () => (await soifDeNadia())?.volonte_degats).toBe('/');
    await expect.poll(async () => (await soifDeNadia())?.volonte).toBe(5);
    await photographierLePanneau(panneau, 'jeu-vampire-volonte');

    // Le test d'Exaltation raté (un 4) : Soif 2 → 3, et un dé de Soif de plus au jet suivant.
    await desImposes([4], () => preparation.getByRole('button', { name: 'Test d’Exaltation', exact: true }).click());
    await expect.poll(async () => (await soifDeNadia())?.soif).toBe(3);
    await expect(preparation.locator('[data-composition-vampire]')).toContainText('dont 3 de Soif (Soif 3)');
    await photographier(preparation, 'jeu-vampire-exaltation');

    // 2.1.0 — les dégâts case par case (p. 126-127), par la porte des dégâts du magasin : huit
    // superficiels en font quatre ; trois remplissent la Santé (six cases), le quatrième change un
    // « / » en « X ». Nadia est Affaiblie, sa Santé (cases sans « X ») passe à 4, et son groupement
    // physique perd deux dés.
    await f.evaluate(id => (window as unknown as { useSessionOSStore: { getState: () => {
        handleApplyImpact: (cible: string, type: 'pc', impact: { value: number; type: string }) => void } } })
        .useSessionOSStore.getState().handleApplyImpact(id, 'pc', { value: 8, type: 'Superficiels' }), c.personnage);
    await expect.poll(async () => (await soifDeNadia())?.sante_degats).toBe('XX////');
    await expect.poll(async () => (await soifDeNadia())?.sante).toBe(4);
    const pistes = preparation.locator('[data-pistes-vampire]');
    await expect(pistes.locator('[data-piste="sante"]')).toContainText('Affaibli');
    await expect(preparation.locator('[data-composition-vampire]')).toContainText('−2 d’Affaiblissement');
    await photographier(preparation, 'jeu-vampire-affaibli');

    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    // Le moteur des fiches pèse 56 Mo depuis le 02/12 (41 Mo le 17/11) : sa lecture dépasse 15 s.
    await expect(creerLaFiche).toBeEnabled({ timeout: 90_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toHaveValue('Nadia', { timeout: 60_000 });
    await expect(ficheHtml.locator('[data-key="identity.clan"]')).toHaveValue('Brujah');
    await expect(ficheHtml.locator('[data-key="specialties.melee"]')).toHaveValue('Couteaux');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-vampire-fiche');

    // 2.2.0 — le bestiaire du livre (p. 370-377) : deux lieutenants de police posés au combat entrent
    // avec la Santé du livre (6), pas les 10 par défaut ; trois aggravés notent trois « X » (p. 126).
    await ouvrirLeModule(gmos, 'Combat-OS');
    await f.getByRole('button', { name: /Fabriquer des adversaires/i }).first().click();
    const atelier = f.locator('[data-atelier-des-adversaires]');
    await atelier.getByRole('button', { name: /^Livre/ }).click();
    const lieutenant = atelier.locator('[data-creature-du-livre="lieutenant-de-police"]');
    await expect(lieutenant).toContainText('p. 371');
    await lieutenant.scrollIntoViewIfNeeded();
    await photographier(atelier, 'jeu-vampire-bestiaire');
    await lieutenant.getByRole('button', { name: 'Au combat (2)' }).click();
    const lieutenants = () => f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().combatants
        .filter(x => x.origineDuLivre?.creatureId === 'lieutenant-de-police')
        .map(x => [x.name, x.hp, x.hpMax, x.sheetData?.groupement_4_nom, x.sheetData?.sante_degats ?? '']));
    await expect.poll(lieutenants).toEqual([
        ['Lieutenant de police 1', 6, 6, 'Armes à feu', ''], ['Lieutenant de police 2', 6, 6, 'Armes à feu', ''],
    ]);
    await f.evaluate(() => {
        const combat = (window as unknown as Fenetre).useCombatStore.getState();
        const premier = combat.combatants.find(x => x.name === 'Lieutenant de police 1')!;
        combat.applyDamage(3, 'Aggravés', [premier.id]);
    });
    await expect.poll(lieutenants).toEqual([
        ['Lieutenant de police 1', 3, 6, 'Armes à feu', 'XXX'], ['Lieutenant de police 2', 6, 6, 'Armes à feu', ''],
    ]);

    // Lancer un test pour un adversaire (17/11) : depuis sa fiche, « Armes à feu 5 » seul — cinq dés.
    const idDuLieutenant = await f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().combatants
        .find(x => x.name === 'Lieutenant de police 1')!.id);
    await f.locator(`[data-combattant="${idDuLieutenant}"]`).getByRole('button', { name: 'Fiche', exact: true }).click();
    const jet = f.locator('[data-jet-du-combattant]');
    await expect(jet).toContainText('Lancer un test pour Lieutenant de police 1');
    const panneauDuLieutenant = jet.locator('[data-panneau-de-jet]');
    await panneauDuLieutenant.locator('select').nth(0).selectOption('groupement_4');
    await expect(panneauDuLieutenant.locator('[data-composition-vampire]')).toContainText('= 5 dés');
    await desImposes([9, 6, 2, 10, 4], () => panneauDuLieutenant.getByRole('button', { name: 'Lancer', exact: true }).click());
    await expect(panneauDuLieutenant.getByText('Victoire', { exact: true }).first()).toBeVisible();
    // Le nom d'un groupement n'est pas un texte de spécialités.
    await expect(jet.locator('[data-preparation-vampire]')).not.toContainText('— Armes à feu');
    await photographier(panneauDuLieutenant, 'jeu-vampire-jet-adversaire');

    // 06/12/2026 (registre § 329) — le lieutenant tire sur Nadia, Affaiblie (« XX//// »), qui porte une
    // veste en kevlar dans son Sac à dos : l'armure 4 se préremplit et partage le coup aggravé (p. 304) ;
    // le coup tombe sur une Santé pleine, la blessure incapacitante se propose (p. 303).
    await f.keyboard.press('Escape');
    await expect(jet).toBeHidden({ timeout: 10_000 });
    await f.evaluate(({ id, lieutenant }) => {
        const w = window as unknown as Fenetre;
        const kevlar = w.useSessionOSStore.getState().getActiveDriver?.()?.catalogue?.objets
            .find(o => o.famille === 'protection' && /kevlar/i.test(o.nom));
        if (!kevlar) throw new Error('pas de kevlar au catalogue du pilote');
        w.useSessionOSStore.setState(s => ({
            players: s.players.map(p => ({ ...p, characters: p.characters.map(ch => ch.id !== id ? ch : {
                ...ch, inventoryItems: [{ id: 'kevlar-de-nadia', name: kevlar.nom, type: 'protection' as const, rarity: 'commun' as const, quantity: 1, weight: 0,
                    description: '', properties: { catalogueId: kevlar.id } }],
            }) })),
        }));
        const combat = w.useCombatStore.getState();
        combat.addCombatant({ name: 'Nadia', init: 0, isPlayer: true, faction: 'player', statuses: [], sourcePlayerId: id } as never);
        const nadia = w.useCombatStore.getState().combatants.find(x => x.name === 'Nadia')!;
        w.useCombatStore.getState().setTarget(lieutenant, nadia.id);
    }, { id: c.personnage, lieutenant: idDuLieutenant });
    await f.locator(`[data-combattant="${idDuLieutenant}"]`).locator('[data-attaquer]').click();
    const attaque = f.locator('[data-ouvert-sur-le-jet]');
    await expect(attaque).toBeVisible({ timeout: 10_000 });
    // Cinq dés : une paire de 10, un 9, un 8, un 7 — sept réussites.
    await desImposes([10, 10, 9, 8, 7], () => attaque.getByRole('button', { name: 'Lancer', exact: true }).click());
    const appliquer = attaque.locator('[data-appliquer-a-la-cible]');
    await expect(appliquer).toBeVisible({ timeout: 10_000 });
    await appliquer.locator('select[aria-label="Type de dégâts"]').selectOption('Aggravés');
    await expect(appliquer.getByLabel('Armure de la cible')).toHaveValue('4');
    await expect(appliquer.locator('[data-partage-par-l-armure]')).toContainText('superficiel');
    await appliquer.scrollIntoViewIfNeeded();
    await photographier(appliquer, 'jeu-vampire-armure');
    await appliquer.getByRole('button', { name: /^Appliquer \d+ à Nadia/ }).click();
    const blessure = appliquer.locator('[data-blessure-incapacitante]');
    await expect(blessure).toBeVisible();
    await desImposes([5], () => blessure.getByRole('button', { name: /^Blessure incapacitante : 1d10 \+ \d+/ }).click());
    await expect(blessure).toContainText('1d10 5 +');
    await photographier(appliquer, 'jeu-vampire-blessure-incapacitante');
}

/** NOC : le moment de calme, les effets du Fiel, le jet d'un Rouage au pupitre. */
/** Delta Green 2.1 : vrais gestes, fiche sauvegardée, SAN, expérience et dégâts sur le plateau jetable. */
async function scenesDeDeltaGreen(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    const lire = () => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p => p.characters).find(ch => ch.id === id)!.sheetData!, c.personnage);
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    const composer = panneau.locator('select').first();
    // Les trois prises du jet (12/11, Claude Code) : la carte des suites est masquée, elle a ses propres prises.
    const sansSuites = await panneau.evaluateHandle(p => { const st = document.createElement('style'); st.textContent = '[data-panneau-de-jet] > [data-carte-du-jeu] { display: none !important; }'; p.ownerDocument.head.appendChild(st); return st; });
    // Le résultat du jet précédent resterait sous les deux premières prises et contredirait leur seuil.
    const sansResultat = await panneau.evaluateHandle(p => { const st = document.createElement('style'); st.textContent = '[data-panneau-de-jet] section[aria-label="Résultat"] { display: none !important; }'; p.ownerDocument.head.appendChild(st); return st; });
    // 2.0.1 : la spécialité suit le nom au menu du jet.
    await expect(composer.locator('option', { hasText: 'Pilotage — Hélicoptère (40)' })).toHaveCount(1);
    await composer.selectOption('pilotage');
    await photographierLePanneau(panneau, 'jeu-delta-green-specialite');
    // Une caractéristique × 5 et un malus de 20 (p. 18, 43) : FOR 10 → 50 − 20 = 30 %.
    await composer.selectOption('FOR');
    await panneau.getByRole('slider').first().fill('-20');
    await expect(panneau).toContainText('× 5 = 50');
    await expect(panneau).toContainText('50 − 20');
    await photographierLePanneau(panneau, 'jeu-delta-green-caracteristique');
    await panneau.getByRole('slider').first().fill('0');
    await sansResultat.evaluate(st => (st as HTMLStyleElement).remove());
    // Une réussite critique : 33 sous 50 % (p. 44) — un double réussi.
    await composer.selectOption('armes_a_feu');
    await f.evaluate(() => { (window as unknown as { __aleatoireDG0: () => number }).__aleatoireDG0 = Math.random; Math.random = () => 0.35; });
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await f.evaluate(() => { Math.random = (window as unknown as { __aleatoireDG0: () => number }).__aleatoireDG0; });
    await expect(panneau).toContainText('Réussite critique — 33 contre 50 %');
    await photographierLePanneau(panneau, 'jeu-delta-green-critique');
    await sansSuites.evaluate(st => (st as HTMLStyleElement).remove());

    await panneau.locator('select').first().selectOption('armes_a_feu');
    await f.evaluate(() => {
        (window as unknown as { __aleatoireDG: () => number }).__aleatoireDG = Math.random;
        Math.random = () => 0.85;
    });
    try {
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        const suites = panneau.locator('[data-delta-green]');
        // La carte du jeu est repliable : la rendre visible avant ses commandes.
        const carte = panneau.locator('[data-carte-du-jeu="delta-green"]');
        if (await carte.count() && !await suites.isVisible()) await carte.locator('summary').click();
        await expect.poll(async () => (await lire()).experience_armes_a_feu).toBe(true);
        await f.evaluate(() => { Math.random = () => 0.5; });
        await suites.getByRole('button', { name: /Améliorer les compétences/ }).click();
        await expect.poll(async () => (await lire()).armes_a_feu).toBe(53);
        await expect(suites.getByRole('button', { name: /Améliorer les compétences/ })).toBeDisabled();

        await panneau.locator('select').first().selectOption('SAN');
        await f.evaluate(() => { Math.random = () => 0.85; });
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        await suites.getByLabel('Perte de SAN').fill('0/1D10');
        await suites.getByRole('button', { name: 'Appliquer la perte de SAN' }).click();
        await expect.poll(async () => (await lire()).SAN).toBe(40);
        await expect.poll(async () => (await lire()).SR).toBe(30);
        await expect(suites.getByRole('button', { name: 'Perte déjà appliquée' })).toBeDisabled();
        await photographierLePanneau(suites, 'jeu-delta-green-san-et-rupture');

        await suites.getByLabel('Chances adverses').fill('60');
        await suites.getByLabel('Dé adverse').fill('67');
        await suites.getByRole('checkbox', { name: /Poursuite/ }).check();
        await expect(suites.getByText(/L’adversaire l’emporte/)).toBeVisible();
        await photographierLePanneau(suites, 'jeu-delta-green-opposition');

        // Les identifiants de combattants utilisent aussi l’aléatoire : rétablir celui-ci
        // avant de créer deux cartes, puis ne fixer que le temps du lancer de dégâts.
        await f.evaluate(() => { Math.random = (window as unknown as { __aleatoireDG: () => number }).__aleatoireDG; });
        await f.evaluate(({ id, nom }) => {
            const combat = (window as unknown as Fenetre).useCombatStore.getState();
            combat.clearCombatants();
            combat.addCombatant({ name: nom, init: 12, isPlayer: true, faction: 'player', statuses: [], sourcePlayerId: id });
            combat.addCombatant({ name: 'Garde de test', init: 10, isPlayer: false, faction: 'enemy', statuses: [], hp: 10, hpMax: 10, sheetData: { PV: 10, FOR: 10, CON: 10 } });
        }, { id: c.personnage, nom: c.nom });
        await ouvrirLeModule(gmos, 'Combat-OS');
        const cartes = f.locator('[data-combattant]');
        const agent = cartes.filter({ has: f.getByText(c.nom, { exact: true }) }).first();
        const combat = agent.locator('[data-combat-delta-green]');
        await combat.locator('summary').click();
        await combat.getByLabel('Cible Delta Green').selectOption({ label: 'Garde de test' });
        await combat.getByRole('checkbox', { name: 'Attaque réussie confirmée' }).check();
        await combat.getByRole('checkbox', { name: /Cible humaine/ }).check();
        await combat.getByLabel('Protection Delta Green').fill('10');
        await f.evaluate(() => { Math.random = () => 0.795; }); // 80 : 8 + 10 − 10 = 8.
        await combat.getByRole('button', { name: 'Lancer et appliquer les dégâts' }).click();
        const garde = () => f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().combatants.find(ch => ch.name === 'Garde de test')!);
        await expect.poll(async () => (await garde()).hp).toBe(2);
        await expect.poll(async () => (await garde()).healthSystem?.state).toBe('critical');
        await photographierLePanneau(agent, 'jeu-delta-green-combat-letalite');
        await photographierLePanneau(f.locator(`[data-combattant="${(await garde()).id}"]`), 'jeu-delta-green-inconscience');
        await combat.getByRole('button', { name: 'Nouvelle attaque' }).click();
        await combat.getByRole('checkbox', { name: 'Attaque réussie confirmée' }).check();
        await f.evaluate(() => { Math.random = () => 0.1; }); // 11 ≤ 15 : 0 PV même avec une armure.
        await combat.getByRole('button', { name: 'Lancer et appliquer les dégâts' }).click();
        await expect.poll(async () => (await garde()).hp).toBe(0);
        await expect.poll(async () => (await garde()).healthSystem?.state).toBe('dead');
    } finally {
        await f.evaluate(() => { Math.random = (window as unknown as { __aleatoireDG: () => number }).__aleatoireDG; });
    }
    await f.waitForTimeout(500); // L’écriture différée du profil jetable doit être arrivée avant rechargement.
    await f.reload(); await attendreLHydratation(gmos);
    await expect.poll(async () => (await lire()).SAN).toBe(40);
    await expect.poll(async () => (await lire()).SR).toBe(30);
    await expect.poll(async () => (await lire()).armes_a_feu).toBe(53);

    // Le pupitre de l'Officier Traitant (12/11) : mode « seuil », sous 50 %, le 01 et les doubles lus.
    await ouvrirLeModule(gmos, 'Dice-OS');
    await expect(f.getByLabel('Mode', { exact: true }).first()).toHaveValue('threshold', { timeout: 15_000 });
    await f.evaluate(() => { (window as unknown as { __aleatoireDG0: () => number }).__aleatoireDG0 = Math.random; Math.random = () => 0.55; });
    await f.getByRole('button', { name: 'LANCER', exact: true }).first().click();
    await f.evaluate(() => { Math.random = (window as unknown as { __aleatoireDG0: () => number }).__aleatoireDG0; });
    await expect(f.getByText('Échec critique — 55 contre 50 %').first()).toBeVisible();
    await f.waitForTimeout(800);
    await photographier(f.locator('body'), 'jeu-delta-green-pupitre');

    // La fiche d'Agent HTML, remplie depuis GM-OS (moteur 26).
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 15_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="skills.firearms"]')).toHaveValue('53', { timeout: 30_000 });
    await expect(ficheHtml.locator('[data-key="specialties.pilot"]')).toHaveValue('Hélicoptère');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-delta-green-fiche');
}

async function scenesDeNoc(c: ContexteDeScene): Promise<void> {
    if (!(c.pilote.gameDriver as { gestesDesHeros?: unknown }).gestesDesHeros) return;
    const f = gmos.fenetre;
    await vue(c.campagne, 'cockpit');
    await f.getByRole('button', { name: /Moment de calme/ }).click();
    const calme = f.locator('[data-gestes-des-heros="calme"]');
    await expect(calme).toBeVisible();
    await photographier(calme, 'jeu-noc-moment-de-calme');
    await calme.getByRole('button', { name: 'Annuler', exact: true }).click();

    await f.getByRole('button', { name: /Effets du Fiel/ }).click();
    const fiel = f.locator('[data-gestes-des-heros="debordement"]');
    await expect(fiel).toBeVisible();
    await fiel.getByRole('button', { name: 'Une fois de plus : Tension', exact: true }).click();
    await fiel.getByRole('button', { name: 'Une fois de plus : Fatigue', exact: true }).click();
    await photographier(fiel, 'jeu-noc-effets-du-fiel');
    await fiel.getByRole('button', { name: 'Annuler', exact: true }).click();

    await jetAuPupitre({
        id: 'capture-rouage', title: 'Agent de la PoliSec — Combat', total: 1, modifier: 0, successes: 1, fails: 0, tagSuccess: true,
        totalDisplay: '1 réussite', rolls: [{ val: 1, sides: 10 }, { val: 9, sides: 10 }, { val: 1, sides: 10 }],
    });
    const rouage = f.locator('[data-fiel-au-pupitre]');
    await expect(rouage).toBeVisible({ timeout: 15_000 });
    await photographier(panneauDuDernierJet(rouage), 'jeu-noc-rouage');

    // La Séquelle à 8 (2026-10-22) : proposée sous le bandeau, puis écartée pour laisser la fiche intacte.
    if ((c.pilote.gameDriver as { franchissements?: unknown[] }).franchissements?.length) {
        await ecrireLaFiche(c, { trauma: 8, sequelles_trauma: 0 });
        await vue(c.campagne, 'cockpit');
        const seuils = f.locator('[data-alertes-de-franchissement]');
        await expect(seuils).toBeVisible({ timeout: 15_000 });
        await photographier(seuils, 'jeu-noc-sequelle');
        await seuils.getByRole('button', { name: 'Écarter', exact: true }).click();
        await ecrireLaFiche(c, { trauma: 2 });
    }
    if ((c.pilote.gameDriver as { gestesDesHeros?: { entraideNocturne?: boolean } }).gestesDesHeros?.entraideNocturne) await finirNoc(c);
}

/** NOC 2.0 : vrais gestes sur les fiches, migration numérique et recharge de Cabale. */
async function finirNoc(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    const lire = () => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p => p.characters).find(ch => ch.id === id)!.sheetData!, c.personnage);
    await ecrireLaFiche(c, { espoir: 1, extase: 1, ferveur: 2, soupcon: 5, trauma: 2, singularite: 1, fatigue: true });
    await vue(c.campagne, 'cockpit');
    await f.getByRole('button', { name: /Moment de calme/ }).click();
    const calme = f.locator('[data-gestes-des-heros="calme"]');
    await expect(calme.getByRole('button', { name: 'Appliquer', exact: true })).toBeDisabled();
    await calme.getByLabel(`Soupçon de ${c.nom} sur espoir`, { exact: true }).fill('2');
    await photographier(calme, 'jeu-noc-soupcon-reparti');
    await calme.getByRole('button', { name: 'Appliquer', exact: true }).click();
    await expect.poll(async () => (await lire()).espoir).toBe(1);
    expect((await lire()).trauma).toBe(1); expect((await lire()).fatigue).toBe(false);
    await f.evaluate(campagne => {
        const store = (window as unknown as Fenetre).useRessourcesDeTableStore;
        store.setState(s => ({ reserves: { ...s.reserves, [campagne]: { ...s.reserves[campagne], Fiel: 0 } } }));
    }, c.campagne);
    await jetAuPupitre({ id: 'noc-choix-beneficiaire', title: 'Rouage hostile', total: 1, modifier: 0, successes: 1, fails: 0, tagSuccess: true,
        totalDisplay: '1 réussite', rolls: [{ val: 1, sides: 10 }, { val: 9, sides: 10 }, { val: 1, sides: 10 }] });
    const rouage = f.locator('[data-fiel-au-pupitre]');
    await expect(rouage.getByRole('button', { name: 'Un Rouage hostile', exact: true })).toBeDisabled();
    await rouage.getByLabel('Héros bénéficiaire de la Singularité').selectOption({ label: c.nom });
    await photographier(panneauDuDernierJet(rouage), 'jeu-noc-singularite-attribuee');
    await rouage.getByRole('button', { name: 'Un Rouage hostile', exact: true }).click();
    await expect.poll(async () => (await lire()).singularite).toBe(3);
    // La recharge doit aussi se voir sur la vraie feuille HTML de Cabale.
    await f.evaluate(campagne => {
        const s = (window as unknown as Fenetre).useSessionOSStore.getState(), c = s.campaigns.find(c => c.id === campagne)!;
        s.updateCampaign(campagne, { groupe: { ...c.groupe, sheetData: { ...c.groupe?.sheetData, 'assets.status.network': 3,
            'network.contacts.0.favours': 0, 'network.contacts.1.favours': 1, 'network.contacts.2.favours': 0,
            'assets.life.creed': 3, 'assets.life.legends': 2, 'assets.technical.observatory': 2, 'tracks.espoir': 0, 'tracks.vecu': 0, 'tracks.singularite': 0 } } });
    }, c.campagne);
    await vue(c.campagne, 'cockpit');
    await f.getByRole('button', { name: /Nouveau scénario/ }).click();
    await f.getByRole('button', { name: 'Remettre', exact: true }).click();
    await expect.poll(() => f.evaluate(campagne => (window as unknown as Fenetre).useSessionOSStore.getState().campaigns.find(c => c.id === campagne)!.groupe?.sheetData['network.contacts.0.favours'], c.campagne)).toBe(2);
    await vue(c.campagne, 'group-sheet');
    const faveurs = f.locator('[data-faveurs-cabale]');
    await faveurs.locator('summary').click();
    await faveurs.locator('input[type=checkbox]').nth(0).check(); await faveurs.locator('input[type=checkbox]').nth(1).check();
    await faveurs.getByRole('button', { name: 'Grande faveur (3)', exact: true }).click();
    await photographier(faveurs, 'jeu-noc-faveurs-cabale');
    const groupeHtml = f.frameLocator('iframe').first();
    await expect(groupeHtml.locator('[data-key="tracks.espoir"].active')).toHaveCount(3);
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creer = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creer).toBeEnabled({ timeout: 20_000 }); await creer.click();
    const fiche = f.frameLocator('iframe').first();
    const piste = fiche.locator('.hotspot[data-key="tracks.vecu"][data-value="6"]');
    await expect(piste).toBeVisible({ timeout: 30_000 }); await piste.click();
    await expect.poll(async () => (await lire()).vecu).toBe(6);
    await expect(fiche.locator('.hotspot[data-key="tracks.vecu"].active')).toHaveCount(6);
    await photographier(f.locator('body'), 'jeu-noc-pistes-numeriques');
    await f.evaluate(({ campagne, personnage }) => {
        const store = (window as unknown as Fenetre).useSessionOSStore;
        store.setState(s => ({ sessions: [{ ...s.sessions[0], id: 'noc-recette', campaignId: campagne, status: 'active', sessionEntityIds: [personnage], publicSummary: '' }] }));
    }, { campagne: c.campagne, personnage: c.personnage });
    const navigateur = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
    try {
        const contexte = await navigateur.newContext({ viewport: { width: 360, height: 1100 }, isMobile: true, hasTouch: true, locale: 'fr-FR', serviceWorkers: 'block', reducedMotion: 'reduce' });
        // Le renderer connaît le port de sync ; son serveur de fiches garde le port standard.
        // Router ce port vers CELUI du profil jetable : ne jamais lire un serveur personnel.
        await contexte.route('**/*', route => {
            const u = new URL(route.request().url());
            if (['data:', 'blob:'].includes(u.protocol)) return route.continue();
            if (u.hostname !== '127.0.0.1') return route.abort();
            if (u.port === String(PORT_FICHES_PAR_DEFAUT) || u.port === String(gmos.ports.fiches)) {
                u.port = String(gmos.ports.fiches); return route.continue({ url: u.href });
            }
            return u.port === String(gmos.ports.sync) ? route.continue() : route.abort();
        });
        await contexte.addInitScript(() => localStorage.setItem('gmos-tablet-uuid', 'noc-recette'));
        const tablette = await contexte.newPage();
        await tablette.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
        await tablette.getByRole('button', { name: new RegExp(c.nom) }).click();
        await expect(tablette.getByText('Connecté', { exact: true })).toBeVisible();
        await tablette.getByTitle('Fiche Personnage', { exact: true }).click();
        await ongletDeLaFiche(tablette, 'Cabale');
        const contacts = tablette.locator('[data-faveurs-cabale]'); await contacts.locator('summary').click();
        for (const largeur of [360, 768, 1180]) {
            await tablette.setViewportSize({ width: largeur, height: 1100 });
            expect(await tablette.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
            await photographier(contacts, `jeu-noc-tablette-${largeur}`);
        }
        await contacts.locator('input[type=checkbox]').nth(2).check();
        await contacts.getByRole('button', { name: 'Petite faveur (1)', exact: true }).click();
        await expect.poll(() => f.evaluate(campagne => (window as unknown as Fenetre).useSessionOSStore.getState().campaigns.find(c => c.id === campagne)!.groupe?.sheetData['network.contacts.2.favours'], c.campagne)).toBe(1);
        await ongletDeLaFiche(tablette, 'Ma fiche');
        const pjHtml = tablette.frameLocator('iframe:visible');
        try { await expect(pjHtml.locator('.hotspot[data-key="tracks.vecu"][data-value="4"]')).toBeVisible({ timeout: 30_000 }); }
        catch (erreur) {
            await test.info().attach('tablette-noc', { body: JSON.stringify({ texte: await tablette.locator('body').innerText(), cadres: await Promise.all(tablette.frames().map(async cadre => ({ url: cadre.url(), texte: (await cadre.locator('body').innerText()).slice(-2500) }))) }), contentType: 'application/json' });
            throw erreur;
        }
        await expect(pjHtml.locator('.hotspot[data-key="tracks.vecu"].active')).toHaveCount(6);
        await pjHtml.locator('.hotspot[data-key="tracks.vecu"][data-value="4"]').click();
        await expect.poll(async () => (await lire()).vecu).toBe(4);
    } finally { await navigateur.close(); }
}

/**
 * Nephilim (2026-10-18) : un sort de Magie avec la Stase puisée, la carte d'une
 * maladresse, une transmutation au Ka d'un construct, le Ka dominant et la
 * Stase plafonnée. Chaque prise suppose ce que le pilote déclare.
 */
async function scenesDeNephilim(c: ContexteDeScene): Promise<void> {
    const jet = (c.pilote.gameDriver as { jet?: { reservesDuPersonnage?: unknown[]; suitesDesCritiques?: unknown[] } }).jet;
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    const [premier, second] = [panneau.locator('select').nth(0), panneau.locator('select').nth(1)];

    // Un sort de Basse Magie, deux degrés de Stase puisés — rien n'est lancé.
    if (jet?.reservesDuPersonnage?.length) {
        await premier.selectOption('occult_magic_first');
        await second.selectOption('ka_fire');
        const stase = panneau.getByRole('button', { name: /^Un point de plus : Stase/ });
        await stase.click();
        await stase.click();
        await photographierLePanneau(panneau, 'jeu-nephilim-sort-et-stase');
        // Relâchés : les relances de la maladresse ne doivent pas les dépenser.
        const moins = panneau.getByRole('button', { name: /^Un point de moins : Stase/ });
        await moins.click();
        await moins.click();
    }

    // La transmutation : l'Œuvre au noir et le Ka-Eau de la cornue, la formule au curseur. Avant tout lancer.
    if (await premier.locator('option[value="occult_alchemy_black"]').count() > 0
        && await second.locator('option[value="alchemy_constructs_retort_water"]').count() > 0) {
        await premier.selectOption('occult_alchemy_black');
        await second.selectOption('alchemy_constructs_retort_water');
        await photographierLePanneau(panneau, 'jeu-nephilim-transmutation');
    }

    // Une maladresse de Magie et sa carte. Un Art à 1 sans approche : 10 % ; on relance, on ne truque pas.
    if (jet?.suitesDesCritiques?.length) {
        await ecrireLaFiche(c, { occult_magic_first: 1 });
        const lance = await jeterJusqua(c, ['occult_magic_first', ''], p => p.locator('[data-suite-du-critique="maladresse"]'), 80);
        await photographierLePanneau(lance, 'jeu-nephilim-maladresse');
        await ecrireLaFiche(c, { occult_magic_first: 4 });
    }

    /*
      **Finir Nephilim** (2026-10-23, N1 à N9) : un Plexus de Feu réglé au bandeau, une
      Conséquence physique au jet du Templier, l'encaissement, les Chutes, le pacte de
      Kabbale. Le bandeau revient à « aucun lieu » et la fiche à son état d'avant.
    */
    if ((jet as { nephilim?: unknown } | undefined)?.nephilim) {
        await vue(c.campagne, 'cockpit');
        await f.getByRole('button', { name: 'Ajouter un point de Lieu magique', exact: true }).click();
        await expect(f.getByText('Plexus de Feu', { exact: true })).toBeVisible();
        await photographier(f.locator('[data-bandeau-des-reserves]').first(), 'jeu-nephilim-lieu-magique');
        await ecrireLaFiche(c, { consequences_physical_minor_active: true });
        await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
        const p = f.locator('[data-panneau-de-jet]').first();
        await p.locator('select').nth(0).selectOption('pastlives_0_degree');
        await p.locator('select').nth(1).selectOption('ka_fire');
        await expect(p.locator('[data-preparation-nephilim]')).toBeVisible();
        await photographierLePanneau(p, 'jeu-nephilim-consequences-et-lieu');
        await ecrireLaFiche(c, { consequences_physical_minor_active: false });

        const sante = f.locator('[data-carte-du-jeu="sante-nephilim"]');
        const physique = sante.locator('[data-piste="physique"]');
        await physique.getByLabel('Dommages physique reçus').fill('5');
        await physique.getByRole('button', { name: 'Proposer', exact: true }).click();
        await expect(physique.locator('[data-options-d-encaissement]')).toBeVisible();
        await photographier(sante, 'jeu-nephilim-encaisser');
        await photographier(f.locator('[data-carte-du-jeu="chutes-nephilim"]'), 'jeu-nephilim-chutes');

        await ecrireLaFiche(c, { occult_kabbalah_hod: 5, ka_water: 4, kabbalah_invocations_0_name: 'Les lutins au dos de nacre', kabbalah_invocations_0_degree: 2, kabbalah_invocations_0_element: 'Eau' });
        const lance = await jeterJusqua(c, ['occult_kabbalah_hod', 'ka_water'], q => q.locator('[data-pacte-de-kabbale]'), 40);
        await lance.getByRole('button', { name: 'Nouer le pacte', exact: true }).click();
        await expect(lance.locator('[data-issue-du-pacte]')).toBeVisible();
        await photographierLePanneau(lance, 'jeu-nephilim-pacte');
        await ecrireLaFiche(c, { occult_kabbalah_hod: 0, ka_water: 4, kabbalah_invocations_0_name: '', kabbalah_invocations_0_degree: 0 });
        await vue(c.campagne, 'cockpit');
        await f.getByRole('button', { name: 'Retirer un point de Lieu magique', exact: true }).click();
        await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    }

    // Le Ka dominant et la Stase plafonnée, sur la fiche GM-OS — dans le formulaire, pas dans le test.
    await ongletDeLaFiche(f, 'Formulaire');
    const section = (titre: string) => f.locator('h3', { hasText: new RegExp(`^${titre}$`) }).first().locator('xpath=..');
    if (await section('Ka dominant').count() > 0) {
        await photographier(section('Ka dominant'), 'jeu-nephilim-ka-dominant');
        await expect(section('Stase et Sapience').locator('[data-plafond]')).toBeVisible();
        await photographier(section('Stase et Sapience'), 'jeu-nephilim-stase-plafonnee');
    }
}

/** Cthulhu Hack : la Fortune sous une Sauvegarde ratée, la suite d'un déclin au pupitre, le Hors Jeu. */
/**
 * **L'opposition explicite** (2026-10-22) : Précision 15 contre un Attribut
 * adverse de 13, avec l'Avantage (+2) — `15 + (10 − 13) + 2 = 14`.
 */
async function scenesDeSymbaroum(c: ContexteDeScene): Promise<void> {
    const pilote = c.pilote.gameDriver as { jet?: { modificateurDuSeuil?: unknown } };
    if (!pilote.jet?.modificateurDuSeuil) return;
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').first().selectOption('precision');
    await panneau.locator('[data-valeur-adverse]').fill('13');
    await panneau.locator('[data-modificateur-du-seuil]').fill('2');
    await expect(panneau.getByText(/15 \+ \(10 − 13\) \+ 2/)).toBeVisible();
    const fenetre = await gmos.application.browserWindow(f);
    await fenetre.evaluate(w => w.setContentSize(1440, 1800));
    await f.evaluate(() => { const st = document.createElement('style'); st.id = 'capture-sans-cartes'; st.textContent = '[data-panneau-de-jet] > [data-carte-du-jeu] { display: none !important; }'; document.head.appendChild(st); });
    // Relancé contre 14 : le résultat du lancer précédent (contre 15) ne doit pas rester sous ce seuil.
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await expect(panneau.getByText(/ \/ 14/).first()).toBeVisible();
    await photographier(panneau, 'jeu-symbaroum-opposition');
    await fenetre.evaluate(w => w.setContentSize(1440, 900));

    // L'Avantage tactique (S3, 2026-10-22) : +2 au seuil, +1D4 aux dégâts rappelé, sans second d20.
    if ((c.pilote.gameDriver as { jet?: { modificateurDuSeuil?: { avantage?: unknown } } }).jet?.modificateurDuSeuil?.avantage) {
        await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
        await panneau.locator('[data-valeur-adverse]').fill('');
        await panneau.locator('[data-modificateur-du-seuil]').fill('0');
        await panneau.locator('[data-avantage-tactique]').check();
        await expect(panneau.getByText(/15 \+ 2 \(Avantage tactique\)/)).toBeVisible();
        await fenetre.evaluate(w => w.setContentSize(1440, 1800));
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        await expect(panneau.getByText('Avantage tactique : +1D4 aux dégâts.')).toBeVisible();
        await photographier(panneau, 'jeu-symbaroum-avantage');
        await panneau.locator('[data-avantage-tactique]').uncheck();
        await fenetre.evaluate(w => w.setContentSize(1440, 900));
    }
    await f.evaluate(() => document.getElementById('capture-sans-cartes')?.remove());

    // Le Seuil de Corruption (S4) : Volonté 10 → seuil 5 ; 4 temporaires + 1 permanente le franchissent.
    if ((c.pilote.gameDriver as { franchissements?: unknown[] }).franchissements?.length) {
        await ecrireLaFiche(c, { corruption_temporaire: 4, corruption_permanente: 1 });
        await vue(c.campagne, 'cockpit');
        const seuils = f.locator('[data-alertes-de-franchissement]');
        await expect(seuils).toBeVisible({ timeout: 15_000 });
        await photographier(seuils, 'jeu-symbaroum-stigmate');
        await seuils.getByRole('button', { name: 'Écarter', exact: true }).click();
        await ecrireLaFiche(c, { corruption_temporaire: 2, corruption_permanente: 1 });
    }

    // La fin de scène (2026-10-22) : la Corruption temporaire revient à 0 — l'aperçu, puis Annuler.
    if ((c.pilote.gameDriver as { gestesDesHeros?: { finDeScene?: unknown[] } }).gestesDesHeros?.finDeScene?.length) {
        await vue(c.campagne, 'cockpit');
        await f.getByRole('button', { name: /Fin de scène/ }).click();
        const fin = f.locator('[data-gestes-des-heros="finDeScene"]');
        await expect(fin).toBeVisible();
        await expect(fin.getByText(/Corruption temporaire 2 → 0/)).toBeVisible();
        await photographier(fin, 'jeu-symbaroum-fin-de-scene');
        await fin.getByRole('button', { name: 'Annuler', exact: true }).click();
    }

    // Finir Symbaroum (2026-10-23) : l'attaque et ses dégâts, la Défense ratée, l'agonie, les cartes de la fiche.
    if (!(c.pilote.gameDriver as { jet?: { symbaroum?: unknown } }).jet?.symbaroum) return;
    const lancer = () => panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    const resultat = panneau.getByRole('region', { name: 'Résultat', exact: true });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    await panneau.locator('select').first().selectOption('precision');
    // Précision 15 contre une Défense de 12 : 15 + (10 − 12) = 13.
    await panneau.locator('[data-valeur-adverse]').fill('12');
    await panneau.locator('[data-modificateur-du-seuil]').fill('0');
    await panneau.getByRole('radio', { name: 'Attaque', exact: true }).check();
    const degats = panneau.locator('[data-degats-symbaroum]');
    for (let i = 0; i < 40 && await degats.count() === 0; i++) await lancer();
    await degats.getByLabel('Protection du PNJ').fill('2');
    await degats.getByLabel('Résistance à la douleur du PNJ').fill('4');
    await degats.getByRole('button', { name: /^Lancer 1D8/ }).click();
    await expect(degats.locator('[data-issue-des-degats]')).toBeVisible();
    await fenetre.evaluate(w => w.setContentSize(1440, 1800));
    await photographier(resultat, 'jeu-symbaroum-degats');

    // La Défense 12 contre une Précision de 13 : 12 + (10 − 13) = 9 ; ratée, on encaisse 6 moins le Cuir.
    await panneau.getByRole('radio', { name: 'Défense', exact: true }).check();
    await panneau.locator('[data-valeur-adverse]').fill('13');
    const encaisser = panneau.locator('[data-encaisser-symbaroum]');
    for (let i = 0; i < 40 && await encaisser.count() === 0; i++) await lancer();
    await encaisser.getByLabel('Dégâts du PNJ').fill('6');
    await encaisser.getByRole('button', { name: 'Lancer la protection et encaisser', exact: true }).click();
    await expect(encaisser.locator('[data-issue-encaisser]')).toBeVisible();
    await photographier(resultat, 'jeu-symbaroum-encaisser');
    await fenetre.evaluate(w => w.setContentSize(1440, 900));

    // L'agonie : à 0, un Test de mort.
    await ecrireLaFiche(c, { endurance_actuelle: 0 });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const endurance = f.locator('[data-carte-du-jeu="endurance-symbaroum"]');
    await endurance.getByRole('button', { name: 'Test de mort (1D20)', exact: true }).click();
    await expect(endurance.locator('[data-dernier-endurance]')).toBeVisible();
    await photographier(endurance, 'jeu-symbaroum-agonie');
    await ecrireLaFiche(c, { endurance_actuelle: 10, _gmos_symbaroum: undefined });

    // La Corruption et un Stigmate noté.
    await ecrireLaFiche(c, { corruption_temporaire: 4, corruption_permanente: 1 });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const corruption = f.locator('[data-carte-du-jeu="corruption-symbaroum"]');
    await corruption.getByRole('button', { name: 'Noter, temporaire', exact: true }).click();
    await photographier(corruption, 'jeu-symbaroum-corruption');
    await ecrireLaFiche(c, { corruption_temporaire: 2, corruption_permanente: 1, _gmos_symbaroum: undefined });

    // Les cartes du meneur : valeurs dérivées, progression, bourse, voyage, règles optionnelles.
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    await photographier(f.locator('[data-carte-du-jeu="derivees-symbaroum"]'), 'jeu-symbaroum-derivees');
    await photographier(f.locator('[data-carte-du-jeu="progression-symbaroum"]'), 'jeu-symbaroum-progression');
    await photographier(f.locator('[data-carte-du-jeu="bourse-symbaroum"]'), 'jeu-symbaroum-bourse');
    const voyage = f.locator('[data-carte-du-jeu="voyage-symbaroum"]');
    await voyage.getByLabel('Distance en kilomètres').fill('45');
    await photographier(voyage, 'jeu-symbaroum-voyage');
    const options = f.locator('[data-carte-du-jeu="options-symbaroum"]');
    await options.getByRole('checkbox', { name: /Attaques parfaites/ }).check();
    await photographier(options, 'jeu-symbaroum-options');
    await options.getByRole('checkbox', { name: /Attaques parfaites/ }).uncheck();
}

/**
 * **Star Trek jusqu'au bout** (2026-10-23) : la tâche préparée (attaque à distance,
 * assistant, vaisseau, marge), ses suites, les cartes Stress et Réputation, et le
 * pupitre de la bataille spatiale dans l'habillage LCARS.
 */
/**
 * **Arkeos Adventures** (2026-12-17, « on va faire les captures du jeu ») : aucun dé pour agir.
 * La mise réglée comme le témoin du livre — 6, Action 1, Atout, Ressource 2 contre un Danger de
 * 10, « Ouf ! De justesse » (p. 41) — ; un échec et ses Touches ; une mise risquée qui tire la
 * Fortune (p. 40, 46-47) ; l'égalité et la Baraka (p. 53) ; puis la fiche de héros HTML.
 */
async function scenesDArkeos(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    const fenetre = await gmos.application.browserWindow(f);
    await fenetre.evaluate(w => w.setContentSize(1440, 1800));
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('trait_action');
    const preparation = panneau.locator('[data-preparation-arkeos]');
    const regler = (nom: string, valeur: string) => preparation.getByLabel(nom, { exact: true }).fill(valeur);
    await regler("Mise d'Audace", '6');
    await regler('Danger', '10');
    await preparation.getByLabel('Atout (+2)', { exact: true }).check();
    await regler('Bonus de Ressource', '2');
    await expect(preparation.locator('[data-composition-arkeos]')).toContainText('Mise 6 + 5 (Archétype 1) = 11 contre Danger 10');
    await expect(preparation.locator('[data-risque-arkeos]')).toContainText('Sans risque');
    await photographier(preparation, 'jeu-arkeos-preparation');
    await panneau.getByRole('button', { name: 'Miser', exact: true }).click();
    await expect(panneau).toContainText('Ouf ! De justesse');
    await photographier(panneau, 'jeu-arkeos-resultat');

    // Un échec de 7 : trois de mise et l'Action contre 10, des Touches à encaisser (p. 56, 61-62).
    await preparation.getByLabel('Atout (+2)', { exact: true }).uncheck();
    await regler('Bonus de Ressource', '0');
    await regler("Mise d'Audace", '2');
    await panneau.getByRole('button', { name: 'Miser', exact: true }).click();
    const suites = panneau.locator('[data-suites-arkeos]');
    // L'étape « Résultat » entière : le verdict, la marge et les boutons sous le résultat.
    const resultat = panneau.locator('section[aria-label="Résultat"]');
    await expect(suites).toContainText('7 Touches subies');
    await photographier(resultat, 'jeu-arkeos-touches');

    // Une mise de 7 sur 12 : la Fortune se tire, d6 puis d10.
    await regler("Mise d'Audace", '7');
    await regler('Danger', '6');
    await expect(preparation.locator('[data-risque-arkeos]')).toContainText('Prise de risque');
    await panneau.getByRole('button', { name: 'Miser', exact: true }).click();
    await expect(suites.locator('[data-fortune-arkeos]')).toBeVisible();
    await photographier(panneau, 'jeu-arkeos-fortune');

    // L'égalité : 5 et l'Action contre 6, Statu quo ou Baraka.
    await regler("Mise d'Audace", '5');
    await regler('Danger', '6');
    await panneau.getByRole('button', { name: 'Miser', exact: true }).click();
    await expect(suites.locator('[data-baraka-arkeos]')).toBeVisible();
    await photographier(resultat, 'jeu-arkeos-baraka');
    await fenetre.evaluate(w => w.setContentSize(1440, 900));

    // 2.1.0 (18/12/2026) : l'Archétype choisi pose les bonus des Traits (p. 7) — Le balèze, 2, 0, 0.
    // La saisie n'est pas enregistrée : la fiche HTML qui suit garde Le malin.
    await ongletDeLaFiche(f, 'Formulaire');
    const archetype = f.locator('div[title="Archétype"]');
    await archetype.getByRole('button').first().click();
    await archetype.getByText('Le balèze', { exact: true }).click();
    const sectionArchetype = f.locator('h3', { hasText: /^Archétype et Traits/ }).locator('xpath=..');
    await expect(sectionArchetype.locator('input[type="number"]').first()).toHaveValue('2');
    await photographier(sectionArchetype, 'jeu-arkeos-archetype');

    await ongletDeLaFiche(f, 'Fiche du jeu');
    // L'Archétype changé n'est pas sauvegardé : la fiche HTML s'ouvre sur celle d'avant (Le malin).
    await f.getByRole('button', { name: 'Ouvrir sans sauvegarder' }).click();
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 15_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toHaveValue('Lucie Marlowe', { timeout: 30_000 });
    await expect(ficheHtml.locator('[data-key="attributes.action"]')).toHaveValue('1');
    await expect(ficheHtml.locator('[data-key="memories.1.text"]')).toHaveValue('A survécu à une crue du Nil');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-arkeos-fiche');
    // La seconde page : le héros, ses Traits, ses Souvenirs une ligne par ligne.
    await ficheHtml.getByRole('combobox').first().selectOption({ index: 1 });
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toBeVisible();
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-arkeos-fiche-heros');

    // Combat-OS (18/12/2026) : « Affronter » un homme de main, Danger 8 sur sa jauge. Le Meneur ne lance
    // rien : Lucie mise 6, Action 1, Atout 2 = 9 contre 8, et sa Touche ôte 1 au Danger (p. 37, 55-56).
    await f.evaluate(({ id, nom }) => {
        const combat = (window as unknown as Fenetre).useCombatStore;
        combat.getState().clearCombatants();
        combat.getState().addCombatant({ name: nom, init: 0, isPlayer: true, faction: 'player', statuses: [], sourcePlayerId: id });
        const lucie = combat.getState().combatants.find(x => x.isPlayer)!;
        combat.getState().addCombatant({ name: 'Homme de main', init: 0, isPlayer: false, faction: 'enemy', statuses: [], hp: 8, hpMax: 8,
            targetId: lucie.id, sheetData: {} } as never);
    }, { id: c.personnage, nom: 'Lucie Marlowe' });
    await ouvrirLeModule(gmos, 'Combat-OS');
    const sbire = f.locator('[data-combattant]').filter({ hasText: 'Homme de main' }).first();
    await expect(sbire).toBeVisible({ timeout: 15_000 });
    await expect(sbire.locator('[data-attaquer]')).toHaveText(/Affronter/);
    await sbire.locator('[data-attaquer]').click();
    const affrontement = f.locator('[data-affrontement-arkeos]');
    await expect(affrontement).toBeVisible({ timeout: 10_000 });
    await expect(affrontement.getByLabel('Danger', { exact: true })).toHaveValue('8');
    await affrontement.getByLabel("Mise d'Audace", { exact: true }).fill('6');
    await affrontement.getByLabel('Atout (+2)', { exact: true }).check();
    await affrontement.getByRole('button', { name: 'Miser pour Lucie Marlowe' }).click();
    await expect(affrontement.locator('[data-resultat-affrontement-arkeos]')).toContainText('mise 6 + 3 = 9 contre Danger 8 : marge +1');
    await affrontement.getByRole('button', { name: /^Infliger 1 Touche/ }).click();
    await expect(affrontement.locator('[data-touches-infligees]')).toContainText('Danger de Homme de main : 7');
    await photographierLePanneau(affrontement, 'jeu-arkeos-affrontement');
    await f.keyboard.press('Escape');
}

/**
 * **Warhammer 4** (2026-12-31, « construis le pilote 2.0.0 et relie la fiche ») : le vrai pilote. Une
 * ligne libre qui dit sa Caractéristique, un Test opposé et son coup, dés saisis (23 : bras droit), les
 * réserves, la Corruption (pilote 2.1.0), puis la fiche HTML reliée — et une saisie qui en revient.
 */
async function scenesDeWarhammer(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    const fenetre = await gmos.application.browserWindow(f);
    const fiche = () => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState()
        .players.flatMap(p => p.characters).find(x => x.id === id)!.sheetData!, c.personnage);
    await fenetre.evaluate(w => w.setContentSize(1440, 2200));
    await f.evaluate(({ campagne, templateId, personnage }) => {
        (window as unknown as Fenetre).useSessionOSStore.setState(s => ({ entities: [...s.entities, { id: 'demo-warhammer-pillard', type: 'npc',
            name: 'Pillard', campaignId: campagne, templateId, sheetData: { capacite_combat: 35, agilite: 30, force: 30, endurance: 35, force_mentale: 30,
                corps_a_corps_base: 5, points_blessure: 12, bras_droit: 1, arme_1: 'Hache', arme_1_degats: '+BF +4' } } as never] }));
        const combat = (window as unknown as Fenetre).useCombatStore.getState();
        combat.clearCombatants();
        combat.addCombatant({ name: 'Greta Holz', init: 38, statuses: [], faction: 'player', isPlayer: true, sourcePlayerId: personnage, hp: 14, hpMax: 14 } as never);
        combat.addCombatant({ name: 'Pillard', init: 30, statuses: [], faction: 'enemy', isPlayer: false, sourceEntityId: 'demo-warhammer-pillard', hp: 12, hpMax: 12 } as never);
    }, { campagne: c.campagne, templateId: c.pilote.gameDriver.templateId, personnage: c.personnage });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    const etape = (nom: string) => panneau.locator(`section[aria-label="${nom}"]`);
    const test_ = panneau.locator('select').first();

    // « Projectiles (Arc) » : le nom de la ligne dit la Capacité de Tir ; aucune colonne à remplir.
    await test_.selectOption('competence_libre_1');
    await expect(panneau.locator('[data-score-warhammer]')).toHaveText('Capacité de Tir 36 + 7 Augmentations = 43');
    await photographier(etape('Composer'), 'jeu-warhammer-ligne-libre');

    // Le Test opposé, au Corps à corps, et le coup : 23 contre 51, le bras droit.
    await test_.selectOption('corps_a_corps_base');
    await panneau.getByRole('button', { name: /^Intermédiaire/ }).click();
    await panneau.getByLabel('Test opposé à').selectOption({ label: 'Pillard' });
    await panneau.getByLabel('Son Test').selectOption('corps_a_corps_base');
    await etape('Préparer').getByLabel(/Dé déjà lancé/).fill('23');
    await photographier(etape('Préparer'), 'jeu-warhammer-preparation');
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await panneau.getByRole('button', { name: 'Saisir le dé' }).click();
    await panneau.getByLabel('Dé de Pillard').fill('61');
    await panneau.getByRole('button', { name: 'Poser' }).click();
    await expect(panneau.locator('[data-zone-warhammer]')).toHaveText('Bras droit');
    await photographier(etape('Résultat'), 'jeu-warhammer-coup');
    await panneau.getByRole('button', { name: 'Porter le coup' }).click();
    await expect(panneau.getByText('Le coup est porté.')).toBeVisible();

    const reserves = panneau.locator('[data-carte-du-jeu="reserves-warhammer"]');
    await photographier(reserves, 'jeu-warhammer-reserves');

    // La Corruption : au repos, puis une exposition menée jusqu'à la mutation. Rien ne s'inscrit avant le geste.
    const corruption = panneau.locator('[data-carte-du-jeu="corruption-warhammer"]');
    await corruption.getByRole('button', { name: /^Modérée/ }).click();
    await photographier(corruption, 'jeu-warhammer-corruption');
    const lancerLeTest = async (de: string) => {
        await corruption.getByLabel(/Dé déjà lancé/).fill(de);
        await corruption.getByRole('button', { name: 'Lancer le Test' }).click();
    };
    await lancerLeTest('38');
    await corruption.getByRole('button', { name: 'Inscrire 1 point' }).click();
    await expect.poll(async () => (await fiche()).points_corruption).toBe(8);
    await lancerLeTest('72');
    await corruption.getByRole('button', { name: 'Passer à la mutation' }).click();
    await corruption.getByRole('button', { name: 'Tirer la mutation' }).click();
    await expect(corruption.locator('[data-mutation-tiree]')).toBeVisible();
    await expect(corruption).toContainText('Points de Corruption 8 − 3 = 5');
    await photographier(corruption, 'jeu-warhammer-mutation');
    await corruption.getByRole('button', { name: 'Ne rien inscrire' }).click();

    // La prière : un 41 contre 62 l'exauce, et le 1 des unités appelle la Colère des dieux.
    await f.evaluate(({ joueur, campagne, templateId, systemId, autres }) => {
        (window as unknown as Fenetre).useSessionOSStore.setState(s => ({ players: s.players.map(p => p.id !== joueur ? p
            : { ...p, characters: [...p.characters, ...autres.map(a => ({ ...a, portraitUrl: '', campaignId: campagne, templateId, systemId }) as never)] }) }));
    }, { joueur: JOUEUR, campagne: c.campagne, templateId: c.pilote.gameDriver.templateId, systemId: c.pilote.gameDriver.id, autres: [
        { id: 'demo-warhammer-adelheid', name: PRETRESSE_DE_WARHAMMER.personnage, sheetData: PRETRESSE_DE_WARHAMMER.sheetData },
        { id: 'demo-warhammer-konrad', name: SORCIER_DE_WARHAMMER.personnage, sheetData: SORCIER_DE_WARHAMMER.sheetData }] });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: 'demo-warhammer-adelheid' });
    await test_.selectOption('competence_libre_1');
    await panneau.getByRole('button', { name: /^Intermédiaire/ }).click();
    await expect(panneau.locator('[data-choix-de-la-priere]')).toBeVisible();
    await photographier(etape('Composer'), 'jeu-warhammer-priere');
    await etape('Préparer').getByLabel(/Dé déjà lancé/).fill('41');
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await panneau.getByRole('button', { name: /^Cibles : une de plus/ }).click();
    await panneau.getByRole('button', { name: 'Tirer la Colère' }).click();
    await expect(panneau.locator('[data-colere]')).toContainText('Points de Péché 2 − 1 = 1');
    await photographier(etape('Résultat'), 'jeu-warhammer-colere');

    // Le Sort : un 13 contre 74 le lance, avec deux DR de mieux que son NI. Puis un Round de Focalisation.
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: 'demo-warhammer-konrad' });
    await test_.selectOption('competence_libre_1');
    await panneau.getByRole('button', { name: /^Intermédiaire/ }).click();
    await expect(panneau.locator('[data-choix-du-sort]')).toContainText('NI 4');
    await photographier(etape('Composer'), 'jeu-warhammer-sort');
    await etape('Préparer').getByLabel(/Dé déjà lancé/).fill('13');
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await expect(panneau.locator('[data-suites-du-sort]')).toContainText('2 DR de mieux que le NI 4');
    await panneau.getByRole('button', { name: /^Portée : une de plus/ }).click();
    await photographier(panneau.locator('[data-suites-du-sort]'), 'jeu-warhammer-sort-resultat');
    // Le Projectile magique (T11) : le même 13 se lit 31, au bras droit, où le Pillard a 1 PA.
    const projectile = panneau.locator('[data-projectile-warhammer]');
    // Contre un loup (T12), la même zone est une patte avant : sa fiche dit sa silhouette.
    await f.evaluate(({ campagne, templateId }) => {
        (window as unknown as Fenetre).useSessionOSStore.setState(s => ({ entities: [...s.entities, { id: 'demo-warhammer-loup', type: 'npc',
            name: 'Loup', campaignId: campagne, templateId, sheetData: { capacite_combat: 35, agilite: 30, force: 30, endurance: 30, points_blessure: 10, silhouette: 'Quadrupède' } } as never] }));
        (window as unknown as Fenetre).useCombatStore.getState()
            .addCombatant({ name: 'Loup', init: 25, statuses: [], faction: 'enemy', isPlayer: false, sourceEntityId: 'demo-warhammer-loup', hp: 10, hpMax: 10 } as never);
    }, { campagne: c.campagne, templateId: c.pilote.gameDriver.templateId });
    await projectile.getByLabel('Cible du Sort').selectOption({ label: 'Loup' });
    await expect(projectile.locator('[data-zone-warhammer]')).toHaveText('Patte avant droite');
    await photographier(projectile, 'jeu-warhammer-silhouette');
    await projectile.getByLabel('Cible du Sort').selectOption({ label: 'Pillard' });
    await expect(projectile.locator('[data-zone-warhammer]')).toHaveText('Bras droit');
    await expect(projectile.locator('[data-calcul-warhammer]')).toContainText('Points de Blessure perdus10');
    await photographier(projectile, 'jeu-warhammer-projectile');
    await projectile.getByRole('button', { name: 'Porter le coup' }).click();
    await expect(projectile.getByText('Le coup est porté.')).toBeVisible();
    await expect.poll(() => f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.getState()
        .entities.find(e => e.id === 'demo-warhammer-pillard')!.sheetData!.points_blessure)).toBe(0);
    await panneau.getByRole('combobox', { name: 'Sort', exact: true }).selectOption('sort_2');
    await panneau.getByRole('button', { name: /^Focaliser d’abord/ }).click();
    await etape('Préparer').getByLabel(/Dé déjà lancé/).fill('24');
    await panneau.getByRole('button', { name: 'Focaliser', exact: true }).click();
    await expect(panneau.locator('[data-focalisation] [data-total]')).toHaveText('3 / 8');
    await panneau.getByRole('button', { name: 'Interrompu…' }).click();
    await photographier(etape('Composer'), 'jeu-warhammer-focalisation');

    // L'Empoignade (T13) : Greta tient le Pillard, puis Force contre Force. Le plateau repart à neuf.
    await f.evaluate(({ personnage }) => {
        const session = (window as unknown as Fenetre).useSessionOSStore;
        session.setState(s => ({ entities: s.entities.map(e => (e.id !== 'demo-warhammer-pillard' ? e
            : { ...e, hp: 12, sheetData: { ...e.sheetData, points_blessure: 12 } })) as never }));
        const combat = (window as unknown as Fenetre).useCombatStore.getState();
        combat.clearCombatants();
        combat.addCombatant({ name: 'Greta Holz', init: 38, statuses: [], faction: 'player', isPlayer: true, sourcePlayerId: personnage, hp: 14, hpMax: 14 } as never);
        combat.addCombatant({ name: 'Pillard', init: 30, statuses: [], faction: 'enemy', isPlayer: false, sourceEntityId: 'demo-warhammer-pillard', hp: 12, hpMax: 12 } as never);
    }, { personnage: c.personnage });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const opposer = async (de: string, sien: string) => {
        await etape('Préparer').getByLabel(/Dé déjà lancé/).fill(de);
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        await panneau.getByRole('button', { name: 'Saisir le dé' }).click();
        await panneau.getByLabel('Dé de Pillard').fill(sien);
        await panneau.getByRole('button', { name: 'Poser' }).click();
    };
    await test_.selectOption('corps_a_corps_base');
    await panneau.getByLabel('Test opposé à').selectOption({ label: 'Pillard' });
    await panneau.getByLabel('Son Test').selectOption('corps_a_corps_base');
    await panneau.getByRole('button', { name: /^Empoigner/ }).click();
    await photographier(etape('Préparer'), 'jeu-warhammer-empoignade-declaree');
    await opposer('23', '61');
    await expect(panneau.locator('[data-empoignade-gagnee]')).toContainText('Pillard : Empêtré 0 → 1');
    await photographier(etape('Résultat'), 'jeu-warhammer-empoignade-gagnee');
    await panneau.getByRole('button', { name: 'Empoigner', exact: true }).click();
    await expect(panneau.getByText('L’Empoignade est posée.')).toBeVisible();
    await panneau.getByRole('button', { name: /^Force contre Force/ }).click();
    await photographier(etape('Composer'), 'jeu-warhammer-empoignade-tour');
    await opposer('18', '47');
    await expect(panneau.locator('[data-suites-de-la-force]')).toContainText('sans armure');
    await photographier(etape('Résultat'), 'jeu-warhammer-empoignade-force');
    // Un tiers : + 20 contre celui qui a le moins d'Avantage.
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: 'demo-warhammer-konrad' });
    await test_.selectOption('corps_a_corps_base');
    await panneau.getByLabel('Test opposé à').selectOption({ label: 'Pillard' });
    await expect(panneau.getByRole('button', { name: /^Empoigné, le moins d’Avantage/ })).toHaveAttribute('aria-pressed', 'true');
    await photographier(etape('Préparer'), 'jeu-warhammer-empoignade-tiers');
    await ouvrirLeModule(gmos, 'Combat-OS');
    const carteDuPillard = f.locator('[data-combattant]').filter({ hasText: 'Pillard' }).first();
    await expect(carteDuPillard.locator('[data-empoigne]')).toBeVisible({ timeout: 15_000 });
    await photographier(carteDuPillard, 'jeu-warhammer-empoignade-plateau');

    // Le combat monté (T14) : Greta charge, la Force de sa monture dans les Dégâts ; puis le Pillard en selle.
    await carteDuPillard.getByRole('button', { name: 'Fin de l’Empoignade' }).click();
    const carteDeGreta = f.locator('[data-combattant]').filter({ hasText: 'Greta Holz' }).first();
    await carteDeGreta.getByRole('button', { name: 'À cheval' }).click();
    await carteDeGreta.getByLabel('Force de la monture').fill('45');
    await carteDeGreta.getByLabel('Force de la monture').press('Enter');
    await photographier(carteDeGreta, 'jeu-warhammer-monte-plateau');
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    await test_.selectOption('corps_a_corps_base');
    await panneau.getByLabel('Test opposé à').selectOption({ label: 'Pillard' });
    await panneau.getByLabel('Son Test').selectOption('corps_a_corps_base');
    await expect(panneau.getByRole('button', { name: /^Cible plus petite que la monture/ })).toHaveAttribute('aria-pressed', 'true');
    await panneau.getByRole('button', { name: /^Charge : Force de la monture/ }).click();
    await photographier(etape('Préparer'), 'jeu-warhammer-monte-charge');
    await opposer('23', '61');
    await expect(panneau.locator('[data-calcul-warhammer]')).toContainText('Bonus de Force de la monture 4');
    await photographier(etape('Résultat'), 'jeu-warhammer-monte-degats');
    await ouvrirLeModule(gmos, 'Combat-OS');
    await carteDuPillard.getByRole('button', { name: 'À cheval' }).click();
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: 'demo-warhammer-konrad' });
    await test_.selectOption('corps_a_corps_base');
    await panneau.getByLabel('Test opposé à').selectOption({ label: 'Pillard' });
    await panneau.getByLabel('Son Test').selectOption('esquive');
    await expect(panneau.getByRole('button', { name: /^Esquive à cheval/ })).toHaveAttribute('aria-pressed', 'true');
    await photographier(etape('Préparer'), 'jeu-warhammer-monte-viser');
    await panneau.getByRole('button', { name: /^La monture/ }).click();
    await expect(panneau.getByRole('button', { name: /^Plus petit que la monture/ })).toHaveCount(0);

    // Le catalogue (pilote 2.2.0, T15) : un Sort choisi remplit sa ligne ; « Enchevêtrement » porte deux entrées, un bouton chacune.
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: 'demo-warhammer-konrad' }, 'Formulaire');
    const sort = (k: number) => f.locator(`[data-champ-du-referentiel="sort_${k}"]`);
    await expect(sort(3).locator('datalist option')).toHaveCount(213, { timeout: 15_000 });
    await sort(3).locator('input').fill('Attaques en chaîne');
    await expect(f.locator('#sort_3_effets')).toHaveValue(/^Projectile magique, Dégâts \+4/);
    await sort(3).getByRole('button', { name: /^Ce que dit le corpus/ }).click();
    await sort(4).locator('input').fill('Enchevêtrement');
    await expect(sort(4).getByRole('button', { name: /^Remplir la ligne/ })).toHaveCount(2);
    await sort(4).evaluate(e => e.scrollIntoView({ block: 'end' }));
    await f.waitForTimeout(500);
    const haut = (await sort(3).boundingBox())!, bas = (await sort(4).boundingBox())!;
    await f.screenshot({ path: path.join(SORTIE, 'jeu-warhammer-catalogue.jpg'), type: 'jpeg', quality: 82, animations: 'disabled', caret: 'hide', scale: 'css',
        clip: { x: haut.x - 12, y: haut.y - 12, width: haut.width + 24, height: bas.y + bas.height - haut.y + 24 } });

    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    await fenetre.evaluate(w => w.setContentSize(1440, 900));

    // La fiche HTML, reliée ; puis une saisie qui revient dans GM-OS.
    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creer = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creer).toBeEnabled({ timeout: 15_000 });
    await creer.click();
    const html = f.frameLocator('iframe').first();
    const cle = (k: string) => html.locator(`[data-key="${k}"]`).first();
    await expect(cle('identity.name')).toHaveValue('Greta Holz', { timeout: 30_000 });
    await expect(cle('attributes.weapon_skill.current')).toHaveValue('41');
    await expect(cle('skills.melee_basic.advances')).toHaveValue('10');
    await expect(cle('skills.advanced.0.name')).toHaveValue('Projectiles (Arc)');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-warhammer-fiche');
    await cle('skills.athletics.advances').fill('12');
    await cle('skills.athletics.advances').blur();
    await expect.poll(async () => Number((await fiche()).athletisme), { timeout: 15_000 }).toBe(12);
    await html.getByRole('combobox').first().selectOption({ index: 1 });
    await expect(cle('weapons.0.name')).toHaveValue('Épée');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-warhammer-fiche-2');
}

/**
 * **Barbarians of Lemuria** (2026-10-27) : le jet réglé comme au livre — une porte Ardue,
 * un dé de bonus —, ses suites (points d'héroïsme), puis la fiche HTML reliée.
 */
async function scenesDeBarbarians(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('vigueur');
    await panneau.locator('select').nth(1).selectOption('carriere1');
    await panneau.getByLabel('Difficulté', { exact: true }).selectOption('-1');
    await panneau.getByLabel('Dés de bonus', { exact: true }).fill('1');
    const preparation = panneau.locator('[data-preparation-barbarians]');
    await expect(preparation.locator('[data-composition-barbarians]')).toContainText('3d6, les deux meilleurs + 4');
    await photographier(preparation, 'jeu-barbarians-preparation');
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    const suites = panneau.locator('[data-suites-barbarians]');
    await expect(suites).toBeVisible();
    await expect(suites).toContainText('Points d’héroïsme (5 sur la fiche)');
    await photographier(panneau, 'jeu-barbarians-suites');

    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 15_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="careers.0.name"]')).toHaveValue('Barbare', { timeout: 30_000 });
    await expect(ficheHtml.locator('[data-key="attributes.strength"]')).toHaveValue('3');
    await expect(ficheHtml.locator('[data-key="weapons.0.damage"]')).toHaveValue('d6+3');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-barbarians-fiche');
}

/**
 * **Pendragon** (2026-12-03, « fait les captures ») : Sire Évrain à cheval, Épée 17 plafonnée par son
 * Équitation 15, +5 de hauteur contre un piéton (p. 147, 149) ; le tour de combat contre un Saxon ; les
 * réglages du tir (p. 152) ; la fiche HTML ; sa carte de Combat-OS, blessé, avec l'écurie.
 */
async function scenesDePendragon(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await f.evaluate(({ id, nom }) => {
        const combat = (window as unknown as Fenetre).useCombatStore.getState();
        combat.clearCombatants();
        combat.addCombatant({ name: nom, init: 0, isPlayer: true, faction: 'player', statuses: [], sourcePlayerId: id });
        combat.addCombatant({ name: 'Guerrier saxon', init: 0, isPlayer: false, faction: 'enemy', statuses: [], hp: 26, hpMax: 26,
            sheetData: { attributes_size: 15, attributes_dexterity: 10, combat_weapon_damage: 5, armour_total: 6, armour_shield: 'Bouclier rond',
                attacks_0_weapon: 'Hache', attacks_0_value: 13, attacks_0_damage: 'Personnage', combat_max_hp: 26, combat_current_hp: 26, combat_major_wound: 13 } } as never);
    }, { id: c.personnage, nom: c.nom });

    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('skills_sword_value');
    const preparation = panneau.locator('[data-preparation-pendragon]');
    await preparation.getByLabel('À cheval', { exact: true }).check();
    await preparation.getByLabel('Opposition', { exact: true }).selectOption('adversaire');
    await preparation.getByLabel('Valeur adverse', { exact: true }).fill('13');
    await expect(preparation).toContainText('hauteur +5');
    await photographier(preparation, 'jeu-pendragon-preparation');

    // Le tour de combat contre le Saxon (table 7.1) : le Saxon est choisi sous le résultat.
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    const tour = panneau.locator('[data-tour-de-pendragon]');
    await expect(tour).toBeVisible({ timeout: 10_000 });
    await tour.getByLabel('Adversaire du tour').selectOption({ label: 'Guerrier saxon' });
    await photographierLePanneau(panneau, 'jeu-pendragon-tour');

    // Les réglages du tir (p. 151-153) : portée moyenne, grand bouclier.
    await preparation.getByLabel('À cheval', { exact: true }).uncheck();
    await preparation.getByLabel('Tir à distance', { exact: true }).check();
    await preparation.getByLabel('Portée', { exact: true }).selectOption('moyenne');
    await preparation.getByLabel('Bouclier de la cible', { exact: true }).selectOption('-10');
    await expect(preparation.locator('[data-options-du-tir]')).toContainText('-15 à la compétence');
    await photographier(preparation, 'jeu-pendragon-tir');
    await preparation.getByLabel('Tir à distance', { exact: true }).uncheck();

    // La fiche HTML reliée.
    await ongletDeLaFiche(f, 'Fiche du jeu');
    // Le moteur des fiches pèse 53 Mo : « Ouverture de la fiche… » dure plus de 15 s.
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 60_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toHaveValue('Sire Évrain', { timeout: 60_000 });
    await expect(ficheHtml.locator('[data-key="skills.sword.value"]')).toHaveValue('17');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-pendragon-fiche');

    // Sa carte de Combat-OS : un coup de 9 (une blessure), puis son destrier perd 6 points (p. 181).
    await f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().handleApplyImpact(id, 'pc', { value: 9 }), c.personnage);
    await ouvrirLeModule(gmos, 'Combat-OS');
    const carte = f.locator('[data-combattant]').filter({ hasText: c.nom }).first();
    await expect(carte).toBeVisible({ timeout: 15_000 });
    const ecurie = carte.locator('[data-ecurie-pendragon]');
    await expect(ecurie).toBeVisible();
    await ecurie.getByLabel('Points perdus par le cheval choisi').fill('6');
    await ecurie.getByRole('button', { name: 'Blesser', exact: true }).click();
    await expect(ecurie.locator('[data-destrier-dernier]')).toContainText('49 restants sur 55');
    await photographier(carte, 'jeu-pendragon-combattant');
}

/**
 * **Traveller** (2026-11-26) : un test Difficile sous un Coup de pouce — trois dés, les deux
 * meilleurs —, ses suites (l'Effet et la chaîne de tâches), la fiche HTML reliée, puis un coup de
 * 10 qui passe de l'END à la FOR sur la carte de Combat-OS (p. 59-63, 74).
 */
async function scenesDeTraveller(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('dexterite');
    await panneau.locator('select').nth(1).selectOption('ingenieur_1');
    await panneau.getByLabel('Difficulté', { exact: true }).selectOption('10');
    await panneau.getByLabel('Coup de pouce ou Coup du sort', { exact: true }).selectOption('1');
    const preparation = panneau.locator('[data-preparation-traveller]');
    await expect(preparation.locator('[data-composition-traveller]')).toContainText('3D, les deux meilleurs + 3');
    await photographier(preparation, 'jeu-traveller-preparation');
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    const suites = panneau.locator('[data-suites-traveller]');
    await expect(suites).toBeVisible();
    await expect(suites.locator('[data-effet-traveller]')).toContainText('Effet');
    await photographier(panneau, 'jeu-traveller-suites');

    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 15_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toHaveValue('Kathya', { timeout: 30_000 });
    await expect(ficheHtml.locator('[data-key="attributes.dexterity.value"]')).toHaveValue('10');
    await expect(ficheHtml.locator('[data-key="skills.35.specialty"]')).toHaveValue('Propulseur-S');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-traveller-fiche');

    // Un coup de 10 : END 7 → 0, puis 3 sur la FOR, choisie par la fiche (p. 74).
    await f.evaluate(({ id, nom }) => {
        const combat = (window as unknown as Fenetre).useCombatStore.getState();
        combat.clearCombatants();
        combat.addCombatant({ name: nom, init: 0, isPlayer: true, faction: 'player', statuses: [], sourcePlayerId: id });
        (window as unknown as Fenetre).useSessionOSStore.getState().handleApplyImpact(id, 'pc', { value: 10 });
    }, { id: personnageDe('traveller'), nom: 'Kathya' });
    const fiche = await f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().players
        .flatMap(p => p.characters).find(p => p.id === id)?.sheetData, personnageDe('traveller'));
    expect(fiche).toMatchObject({ endurance: 0, force: 3, dexterite: 10, endurance_md: -3, force_md: -1 });
    await ouvrirLeModule(gmos, 'Combat-OS');
    const carte = f.locator('[data-combattant]').first();
    await expect(carte).toBeVisible({ timeout: 15_000 });
    await photographier(carte, 'jeu-traveller-sante');

    // TRV-A4 (27/11/2026) : la Tactique de chaque camp et l'embuscade, avant le jet d'initiative (p. 71).
    const initiative = f.locator('[data-initiative-traveller]');
    await expect(initiative).toBeVisible({ timeout: 15_000 });
    await initiative.getByLabel('Effet de Tactique des Voyageurs').fill('2');
    await initiative.getByLabel('Camp qui tend l’embuscade').selectOption('voyageurs');
    await photographier(initiative, 'jeu-traveller-initiative');
    // TRV-A5 : 95 rads, puis une arme à rayonnement (160) : 255 rads, 2D de dégâts, −1 END permanent (p. 78).
    const dose = carte.locator('[data-dose-de-radiations]');
    await expect(dose.locator('[data-dose-rads]')).toContainText('95 rads');
    await dose.locator('summary').click();
    await dose.getByLabel('Dose reçue (rads)').fill('160');
    await dose.getByRole('button', { name: /Exposer/ }).click();
    await expect(dose.locator('[data-exposition]')).toContainText('2D de dégâts');
    await expect(dose.locator('[data-dose-rads]')).toContainText('255 rads');
    await photographier(carte, 'jeu-traveller-radiations');

    // TRV-A2 (27/11/2026) : un pirate tire sur Kathya — DEX + Combat Arme, puis les dés du fusil + l'Effet,
    // moins le gilet de Kathya (p. 74-75), appliqués par la porte des dégâts.
    await f.evaluate(() => {
        const combat = (window as unknown as Fenetre).useCombatStore.getState();
        const kathya = combat.combatants.find(c => c.isPlayer)!;
        combat.addCombatant({ name: 'Pirate', init: 9, isPlayer: false, faction: 'enemy', statuses: [], targetId: kathya.id,
            sheetData: { force: 7, dexterite: 9, endurance: 7, combat_arme_1: '1', combat_arme_1_specialite: 'Armes d’épaule',
                arme_1: 'Fusil', arme_1_degats: '3D', arme_1_portee: '500 m', arme_1_munitions: '30' } } as never);
    });
    const pirate = f.locator('[data-combattant]').filter({ hasText: 'Pirate' }).first();
    await expect(pirate).toBeVisible({ timeout: 15_000 });
    await pirate.locator('[data-attaquer]').click();
    const jet = f.locator('[data-ouvert-sur-le-jet]');
    await expect(jet).toBeVisible({ timeout: 10_000 });
    // Le jet peut manquer (2D + 2 contre 8) : on relance jusqu'à toucher.
    for (let essai = 0; essai < 8; essai++) {
        await jet.getByRole('button', { name: 'Lancer', exact: true }).click();
        await expect(jet.locator('[data-degats-traveller]')).toBeVisible();
        if (await jet.locator('[data-degats-traveller][data-coup-nul]').count() === 0) break;
    }
    const degats = jet.locator('[data-degats-traveller]:not([data-coup-nul])');
    await expect(degats).toBeVisible();
    await degats.getByRole('button', { name: /^Lancer 3D/ }).click();
    await expect(degats.locator('[data-calcul-traveller]')).toContainText('(armure)');
    // TRV-A6 (27/11/2026) : le tir se décompte sur la fiche du pirate, « 30 » devient « 29/30 » (p. 74-76).
    await expect(degats.locator('[data-munitions-traveller]')).toContainText('Munitions : 30/30');
    await photographierLePanneau(jet, 'jeu-traveller-degats');
    await degats.getByRole('button', { name: /^Appliquer \d+ à Kathya/ }).click();
    await expect(degats.locator('[data-coup-applique]')).toBeVisible();
    await degats.getByRole('button', { name: 'Décompter 1' }).click();
    await expect(degats.locator('[data-munitions-decomptees]')).toContainText('30/30 → 29/30');
    // La carte du pirate propose de recharger (une action mineure, p. 74) ; sa fiche, ouverte par
    // « Attaquer », se ferme d'abord (Échap, registre des surcouches).
    await f.keyboard.press('Escape');
    await expect(jet).toBeHidden({ timeout: 10_000 });
    const ressources = pirate.locator('[data-ressources-traveller]');
    await expect(ressources.locator('[data-recharger]')).toContainText('Recharger Fusil (29/30)', { timeout: 10_000 });
    await ressources.scrollIntoViewIfNeeded();
    await photographier(pirate, 'jeu-traveller-ressources');

    // TRV-M1 (27/11/2026) : le module « Vaisseau et sauts », déclaré par le pilote 2.3.0 — le
    // Franc-Marchand du livre (p. 190), un saut d'un parsec préparé, l'Astrogation réussie (p. 153).
    await vue(c.campagne, 'modules-du-jeu');
    await expect(f.locator('[data-hub-consultation="modules-du-jeu-mj"]')).toBeVisible({ timeout: 15_000 });
    await f.locator('article').filter({ has: f.getByRole('heading', { name: 'Vaisseau, sauts, commerce, combat, atlas et flottes', exact: true }) })
        .getByRole('button', { name: 'Ouvrir le pupitre', exact: true }).click();
    const pupitre = f.locator('[data-pupitre-vaisseau-traveller]');
    await expect(pupitre).toBeVisible({ timeout: 15_000 });
    await pupitre.getByLabel('Nom du vaisseau').fill('Beowulf');
    await pupitre.getByRole('button', { name: 'Vaisseau du livre' }).click();
    await expect(pupitre.locator('[data-nom-du-vaisseau]')).toHaveText('Beowulf');
    await pupitre.getByRole('button', { name: 'Préparer le saut' }).click();
    await pupitre.getByLabel('Effet de l’Astrogation').fill('2');
    await pupitre.getByRole('button', { name: 'Valider' }).first().click();
    await expect(pupitre.locator('[data-etape-ingenieur]')).toContainText('MD +2');
    const fenetreDuPupitre = await gmos.application.browserWindow(f);
    await fenetreDuPupitre.evaluate(w => w.setContentSize(1440, 1900));
    // Les toasts des coups précédents s'effacent seuls au bout de 3 s (`useToastStore`) : on les laisse partir.
    await f.waitForTimeout(3_500);
    await photographier(pupitre, 'jeu-traveller-vaisseau');

    // TRV-M2 (28/11/2026) : l'onglet « Commerce » — l'escale à Regina (A788899-C), Jenghe à 2 parsecs,
    // une semaine d'amarrage, les passagers et le fret cherchés (Effet saisi), deux intermédiaires
    // embarqués (Population 8, astroport A : 2D + 8 donne toujours trois passagers au moins, p. 235),
    // un fournisseur et 10 t d'Électroniques communes (toujours disponibles, 2D × 10 t, p. 240).
    await pupitre.locator('[data-onglet-commerce]').click();
    await pupitre.getByLabel('Nom du monde (escale)').fill('Regina');
    await pupitre.getByLabel('Profil (escale)').fill('A788899-C');
    await pupitre.getByRole('button', { name: 'Noter', exact: true }).first().click();
    await expect(pupitre.locator('[data-monde-actuel]')).toContainText('Astroport A');
    await pupitre.getByLabel('Parsecs jusqu’à la destination').fill('2');
    await pupitre.getByLabel('Nom du monde (destination)').fill('Jenghe');
    await pupitre.getByLabel('Profil (destination)').fill('B544548-9');
    await pupitre.getByRole('button', { name: 'Noter', exact: true }).nth(1).click();
    await expect(pupitre.locator('[data-destination]')).toContainText('Jenghe');
    await pupitre.getByRole('button', { name: 'Semaine d’amarrage' }).click();
    await pupitre.getByLabel('Effet du test de commerce').fill('2');
    await pupitre.getByLabel('Intendant le plus élevé').fill('1');
    await pupitre.getByRole('button', { name: 'Chercher des passagers' }).click();
    await pupitre.getByLabel('Passagers intermédiaire à embarquer').fill('2');
    await pupitre.getByRole('button', { name: 'Embarquer' }).click();
    await expect(pupitre.locator('[data-a-bord]')).toContainText('2 × intermédiaire → Jenghe');
    await pupitre.getByRole('button', { name: 'Chercher du fret' }).click();
    await pupitre.getByLabel('Effet de la recherche').fill('1');
    await pupitre.getByLabel('Courtier du Voyageur').fill('1');
    await pupitre.getByRole('button', { name: 'Trouver un fournisseur' }).click();
    await pupitre.getByLabel('Tonnes de Électroniques communes à acheter').fill('10');
    await pupitre.locator('[data-fournisseur] tr').filter({ hasText: 'Électroniques communes' }).getByRole('button', { name: 'Acheter' }).click();
    await expect(pupitre.locator('[data-en-soute]')).toContainText('Électroniques communes');
    // L'onglet est plus haut que celui du vaisseau : la fenêtre s'allonge pour que la capture le prenne entier.
    await fenetreDuPupitre.evaluate(w => w.setContentSize(1440, 2700));
    await f.waitForTimeout(3_500);
    await photographier(pupitre, 'jeu-traveller-commerce');

    // TRV-M3 (28/11/2026) : l'onglet « Combat » — une tourelle double (laser pulsé, rampe de missiles)
    // montée sur le Beowulf, la Corvette de patrouille du livre à Longue portée, l'Initiative, un tir
    // du laser (Effet 3 saisi), la riposte tirée du pirate (ses lasers à faisceau ne portent pas à
    // Longue : une salve de missiles, p. 163, 167).
    await pupitre.locator('[data-onglet-combat]').click();
    await pupitre.getByLabel('Monture à ajouter').selectOption('tourelle-double');
    await pupitre.getByRole('button', { name: 'Ajouter', exact: true }).click();
    await pupitre.getByLabel('Tourelle double, place 1').selectOption('laser-pulse');
    await pupitre.getByLabel('Tourelle double, place 2').selectOption('rampe-missiles');
    // TRV-M5 : la réserve de la monture se lit « Missile standard … 12 » (menu de munition et stock).
    await expect(pupitre.locator('[data-armement="voyageurs"]')).toContainText('Missile standard');
    await pupitre.getByRole('button', { name: 'Commencer le combat' }).click();
    await pupitre.getByLabel('Nom de l’adversaire').fill('Le Charognard');
    await pupitre.getByRole('button', { name: 'Ajouter un adversaire' }).click();
    await expect(pupitre.locator('[data-vaisseau-combat]').nth(1)).toContainText('Le Charognard');
    await pupitre.getByLabel('Total de 2D + Pilote').fill('9');
    await pupitre.getByRole('button', { name: 'Lancer l’Initiative' }).click();
    await expect(pupitre.locator('[data-etat-du-combat]')).toContainText('Round 1');
    await pupitre.getByRole('button', { name: 'Phase suivante' }).click();
    await pupitre.getByLabel('Effet de l’attaque').fill('3');
    await pupitre.getByRole('button', { name: 'Valider', exact: true }).click();
    await expect(pupitre.locator('[data-journal-du-combat]')).toContainText('Beowulf tire (Laser pulsé)');
    await pupitre.locator('[data-attaque-adversaire]').getByRole('button', { name: 'Tirer' }).click();
    await expect(pupitre.locator('[data-salves]')).toContainText('Le Charognard → Beowulf');
    await f.waitForTimeout(3_500);
    await photographier(pupitre, 'jeu-traveller-combat');

    // TRV-M4 (28/11/2026) : l'onglet « Atlas » — le sous-secteur nommé, généré selon le livre (p. 242-256),
    // la proposition gardée, puis la fiche d'un monde ouverte sur la carte.
    await pupitre.locator('[data-onglet-atlas]').click();
    await pupitre.getByLabel('Nom du sous-secteur').fill('La Traverse de Sel');
    await pupitre.getByRole('button', { name: 'Nommer', exact: true }).click();
    await expect(pupitre.locator('[data-etat-de-l-atlas]')).toContainText('La Traverse de Sel');
    await pupitre.getByRole('button', { name: 'Générer le sous-secteur' }).click();
    await pupitre.getByRole('button', { name: 'Tout garder' }).click();
    await expect(pupitre.locator('[data-hex].trv-hex-monde').first()).toBeVisible();
    await pupitre.locator('[data-hex].trv-hex-monde').first().click();
    await expect(pupitre.locator('[data-fiche-du-monde]')).toContainText('généré selon le livre');
    // La case suit l'état du moteur : elle se coche au retour de la commande.
    await pupitre.locator('[data-fiche-du-monde]').getByLabel('Connu des Voyageurs').click();
    await expect(pupitre.locator('[data-fiche-du-monde]').getByLabel('Connu des Voyageurs')).toBeChecked();
    await f.waitForTimeout(3_500);
    await photographier(pupitre, 'jeu-traveller-atlas');

    // TRV-M5 (28/11/2026) : l'onglet « Flotte » — le Beowulf et sa flotte contre deux vaisseaux du livre
    // à Longue portée, le vaisseau amiral, la fiche de flotte dépliée (Garde Haute p. 108-111),
    // l'Initiative de flotte, puis un tir sans jet pour toucher (p. 116).
    await pupitre.locator('[data-onglet-flotte]').click();
    await pupitre.getByLabel('Nom de la flotte adverse').fill('Escadre du Charognard');
    await pupitre.getByLabel('Portée de départ de la bataille').selectOption('longue');
    await pupitre.getByRole('button', { name: 'Commencer la bataille' }).click();
    const flotteA = pupitre.locator('[data-flotte="a"]'), flotteB = pupitre.locator('[data-flotte="b"]');
    await flotteA.getByLabel('Fiche de départ, camp a').selectOption('voyageurs');
    await flotteA.getByRole('button', { name: 'Ajouter', exact: true }).click();
    await expect(flotteA.locator('[data-unite-de-flotte]')).toContainText('Beowulf');
    await flotteB.getByRole('button', { name: 'Ajouter', exact: true }).click();
    await flotteB.getByLabel('Fiche de départ, camp b').selectOption('escorte-rapprochee');
    await flotteB.getByRole('button', { name: 'Ajouter', exact: true }).click();
    await expect(flotteB.locator('[data-unite-de-flotte]')).toHaveCount(2);
    await flotteA.getByRole('button', { name: 'Faire de Beowulf le vaisseau amiral' }).click();
    await flotteB.locator('[data-unite-de-flotte]').first().getByRole('button', { name: 'Fiche', exact: true }).click();
    await expect(flotteB.locator('[data-fiche-de-flotte]')).toContainText('Coque ajustée');
    await pupitre.getByRole('button', { name: 'Lancer l’Initiative' }).click();
    await expect(pupitre.locator('[data-etat-de-la-bataille]')).toContainText('Round 1');
    await pupitre.getByRole('button', { name: 'Étape suivante' }).click();
    await expect(pupitre.locator('[data-tir-de-flotte]')).toBeVisible();
    await pupitre.locator('[data-tir-de-flotte]').getByRole('button', { name: /Résoudre le tir/ }).click();
    await expect(pupitre.locator('[data-journal-de-flotte]')).toContainText('Beowulf tire');
    await fenetreDuPupitre.evaluate(w => w.setContentSize(1440, 2900));
    await f.waitForTimeout(3_500);
    await photographier(pupitre, 'jeu-traveller-flotte');
}

/**
 * **Pénombre** (2026-11-22) : un effet magique de geste préparé — D20 merveilleux, niveau 3 sur une
 * cible lointaine —, ses suites (succès dé par dé, relance, issues), puis la fiche HTML reliée.
 */
async function scenesDePenombre(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('ame');
    await panneau.locator('select').nth(1).selectOption('atout3_niveau');
    await panneau.getByLabel('Tenter des merveilles').check();
    await panneau.getByLabel('Effet magique').check();
    await panneau.getByLabel('Niveau de l\'effet', { exact: true }).fill('3');
    await panneau.getByLabel('Niveau de maîtrise', { exact: true }).fill('3');
    await panneau.getByLabel('Distance', { exact: true }).selectOption('lointain');
    const preparation = panneau.locator('[data-preparation-penombre]');
    await expect(preparation.locator('[data-composition-penombre]')).toContainText('1D20 + 3D6 ; difficulté 5 ; 2 jetons');
    await photographier(preparation, 'jeu-penombre-preparation');
    const fenetre = await gmos.application.browserWindow(f);
    await fenetre.evaluate(w => w.setContentSize(1440, 1800));
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    const suites = panneau.locator('[data-suites-penombre]');
    await expect(suites).toBeVisible();
    await expect(suites.locator('[data-des-penombre]')).toContainText('D20 merveilleux');
    await photographier(panneau, 'jeu-penombre-suites');
    await fenetre.evaluate(w => w.setContentSize(1440, 900));

    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 15_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toHaveValue('Lancine', { timeout: 30_000 });
    await expect(ficheHtml.locator('[data-key="harmonics.soul"]')).toHaveValue('D8');
    await expect(ficheHtml.locator('[data-key="assets.0.description"]')).toHaveValue('N’aie pas peur, que pourrais-je te faire ?');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-penombre-fiche');
}

/**
 * **Argyropée** (2026-11-08) : le test préparé (métier, entraide, action complexe), le
 * résultat et le Panache, un test en opposition, puis la fiche HTML reliée. Le 09/11 : la
 * Faveur divine, la journée et la magie au panneau, le test de PNJ et la Guigne au pupitre.
 */
async function scenesDArgyropee(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('serrurerie');
    await panneau.getByLabel('Métier', { exact: true }).selectOption('0');
    const preparation = panneau.locator('[data-preparation-argyropee]');
    await expect(preparation.locator('[data-composition-argyropee]')).toContainText('1d10 (0 à 9) + 5');
    await photographier(preparation, 'jeu-argyropee-preparation');
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await expect(panneau.locator('[data-suites-argyropee]')).toBeVisible();
    await photographier(panneau, 'jeu-argyropee-suites');

    await preparation.locator('[data-action-complexe] summary').click();
    await preparation.getByLabel(/Furtivité 4/).check();
    await expect(preparation.locator('[data-action-complexe]')).toContainText('moyenne 3');
    await photographier(preparation, 'jeu-argyropee-action-complexe');
    await preparation.getByLabel(/Furtivité 4/).uncheck();

    await preparation.getByLabel('Test en opposition').check();
    await preparation.getByLabel('Score de l’adversaire').fill('4');
    for (let i = 0; i < 2; i++) await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await expect(panneau.locator('[data-suite-opposition-argyropee]')).toBeVisible();
    await photographier(panneau, 'jeu-argyropee-opposition');
    await preparation.getByLabel('Test en opposition').uncheck();

    // 09/11/2026 : la Faveur divine cochée, la journée (réveil, repas, Exubérance) et la magie.
    if (await panneau.locator('[data-journee-argyropee]').count()) {
        await preparation.locator('[data-faveur-argyropee] input').check();
        await expect(panneau.locator('[data-magie-argyropee]')).toContainText('3 points en sorts');
        await panneau.getByLabel('Sans lueur').check();
        await photographier(panneau.locator('[data-journee-argyropee]').locator('xpath=..'), 'jeu-argyropee-journee');
        await panneau.getByLabel('Sans lueur').uncheck();
        await preparation.locator('[data-faveur-argyropee] input').uncheck();

        // Le pupitre du Conteur : un PNJ, compétence non privilégiée, carrière +2, et la Guigne.
        await ouvrirLeModule(gmos, 'Dice-OS');
        const pnj = f.locator('[data-pupitre-argyropee]');
        await expect(pnj).toBeVisible({ timeout: 15_000 });
        await pnj.getByLabel('Bonus de carrière').fill('2');
        await pnj.getByLabel('Modificateur du Conteur').fill('-1');
        await expect(f.locator('[data-guigne-argyropee]')).toContainText('Vanille');
        await f.getByRole('button', { name: 'LANCER', exact: true }).first().click();
        await f.waitForTimeout(800);
        await photographier(pnj.locator('xpath=ancestor::*[@data-panneau][1]/..'), 'jeu-argyropee-pupitre');
        await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    }

    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 15_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="careers.0.name"]')).toHaveValue('Malandrin', { timeout: 30_000 });
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toHaveValue('Vanille');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-argyropee-fiche');
}

/**
 * **RuneQuest** (2026-10-30) : l'épée large de Vasana réglée — situation −10, augmentée
 * d'une réussite (+20) —, le résultat et la localisation du coup, puis la table de
 * résistance, POU 15 contre 14 : 55 % (p. 145-146). Depuis le 03/11 (RQ-A3, RQ-A4) : les
 * dégâts d'une spéciale parée, et les rangs d'action dans Combat-OS.
 */
async function scenesDeRuneQuest(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('arme1');
    await panneau.getByLabel('Modificateur de situation', { exact: true }).fill('-10');
    await panneau.getByLabel('Augmentation', { exact: true }).selectOption('20');
    const preparation = panneau.locator('[data-preparation-runequest]');
    await expect(preparation.locator('[data-composition-runequest]')).toContainText('Épée large 65 % + 20 augmentation − 10 situation = 75 %');
    await photographier(preparation, 'jeu-runequest-preparation');
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    const suites = panneau.locator('[data-suites-runequest]');
    await expect(suites).toBeVisible();
    // RQ-A2 (01/11) : les valeurs de deux cibles fictives diffèrent de celles de Vasana.
    const combatAvant = await f.evaluate(champs => {
        const combat = (window as unknown as Fenetre).useCombatStore;
        const { combatants, currentTurnIdx } = combat.getState();
        combat.setState({ currentTurnIdx: 0, combatants: [
            { id: 'rq-broo', name: 'Broo', init: 1, isPlayer: false, faction: 'enemy', statuses: [], targetId: 'rq-broo',
                sheetData: Object.fromEntries(champs.map(champ => [champ, 7])) },
            { id: 'rq-guerrier', name: 'Guerrier', init: 2, isPlayer: false, faction: 'enemy', statuses: [],
                sheetData: Object.fromEntries(champs.map(champ => [champ, 3])) },
        ] });
        return { combatants, currentTurnIdx };
    }, Object.values(c.pilote.gameDriver.jet?.runequest?.localisations ?? {}));
    try {
        await suites.getByRole('button', { name: 'Localiser le coup (1D20)', exact: true }).click();
        const localisation = suites.locator('[data-localisation-runequest]');
        await expect(localisation).toContainText('Localisation :');
        await expect(localisation).not.toContainText('PV');
        const resultat = await localisation.textContent();
        const pv = suites.locator('[data-pv-cible-runequest]');
        await expect(pv).toContainText('Broo');
        await expect(pv).toContainText('7 PV max. sur la fiche');
        await suites.getByLabel('Cible du coup', { exact: true }).selectOption('rq-guerrier');
        await expect(pv).toContainText('Guerrier');
        await expect(pv).toContainText('3 PV max. sur la fiche');
        await expect(localisation).toHaveText(resultat!);
        await suites.getByLabel('Cible du coup', { exact: true }).selectOption('');
        await expect(pv).toHaveText('Choisir une cible pour lire les PV de la zone.');
        await suites.getByLabel('Cible du coup', { exact: true }).selectOption('rq-broo');
        await photographier(panneau, 'jeu-runequest-suites');

        // RQ-A3 (03/11) : une spéciale à 09, parée par une arme de durabilité 12 — 17 dégâts, 5 passent.
        await f.evaluate(() => {
            const w = window as unknown as { __hasardDOrigine?: () => number };
            w.__hasardDOrigine = Math.random;
            // d100 : 0 puis 9 ; dégâts : d8 6, d8 6, d4 3 ; localisation : d20 16 (bras gauche).
            const file = [0.001, 0.901, 0.626, 0.626, 0.501, 0.751];
            Math.random = () => file.shift() ?? 0.5;
        });
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        const degats = panneau.locator('[data-degats-runequest]');
        await expect(degats).toBeVisible();
        await expect(degats.locator('[data-formule-runequest]')).toHaveText('2D8+2 + 1D4');
        await degats.getByLabel('Défense', { exact: true }).selectOption('parade');
        await degats.getByLabel('Niveau de la défense', { exact: true }).selectOption('reussite');
        await degats.getByLabel('Durabilité de l’arme qui pare', { exact: true }).fill('12');
        await degats.getByRole('button', { name: 'Lancer les dégâts', exact: true }).click();
        await expect(degats.locator('[data-degats-lances]')).toContainText('17 (2D8+2 : 14 · 1D4 : 3) − 12 durabilité = 5 passent');
        await panneau.getByRole('button', { name: 'Localiser le coup (1D20)', exact: true }).click();
        await expect(panneau.getByLabel('Dégâts portés', { exact: true })).toHaveValue('5');
        await photographierLePanneau(panneau, 'jeu-runequest-degats');
    } finally {
        await f.evaluate(() => {
            const w = window as unknown as { __hasardDOrigine?: () => number };
            if (w.__hasardDOrigine) Math.random = w.__hasardDOrigine;
        });
        await f.evaluate(avant => (window as unknown as Fenetre).useCombatStore.setState(avant), combatAvant);
    }

    // La situation reste réglée d'un jet à l'autre ; l'augmentation, elle, n'a valu qu'une fois.
    await panneau.getByLabel('Modificateur de situation', { exact: true }).fill('0');
    await panneau.locator('select').nth(0).selectOption('pou');
    await panneau.getByLabel('Test de caractéristique', { exact: true }).selectOption('resistance');
    await panneau.getByLabel('Caractéristique passive', { exact: true }).fill('14');
    await expect(preparation.locator('[data-composition-runequest]')).toContainText('= 55 %');
    await photographier(preparation, 'jeu-runequest-resistance');

    // RQ-A6 (03/11) : un sort runique sous l'affinité de l'Air (90 %), réussi à 30 — 2 PR d'Orlanth ;
    // puis la Haine (Empire lunar) en spéciale à 12 inspire l'épée large, +30 % pour la situation.
    await f.evaluate(() => {
        const w = window as unknown as { __hasardDOrigine?: () => number };
        w.__hasardDOrigine = Math.random;
        // d100 : 3 puis 0 (le second jet a sa file, posée juste avant lui).
        const file = [0.301, 0.001];
        Math.random = () => file.shift() ?? 0.5;
    });
    try {
        await panneau.locator('select').nth(0).selectOption('rune_air');
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        const sortilege = panneau.locator('[data-magie-runequest]');
        await expect(sortilege).toBeVisible();
        await sortilege.getByLabel('Sort', { exact: true }).fill('Vent tempétueux');
        await sortilege.getByLabel('Coût du sort', { exact: true }).fill('2');
        await sortilege.getByRole('button', { name: 'Payer le sort', exact: true }).click();
        await expect(sortilege.locator('[data-paiement-runequest]')).toContainText('Vent tempétueux : payé 2 PR (Orlanth Aventureux, reste 1)');
        await photographier(panneau.locator('[data-suites-runequest]'), 'jeu-runequest-magie');
        await sortilege.getByRole('button', { name: 'Annuler le paiement', exact: true }).click();

        await panneau.locator('select').nth(0).selectOption('passion2');
        // Le paiement et le journal tirent aussi au hasard : la file du d100 se pose juste avant le jet — 1 puis 2.
        await f.evaluate(() => { const file = [0.101, 0.201]; Math.random = () => file.shift() ?? 0.5; });
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        const inspiration = panneau.locator('[data-inspiration-runequest]');
        await inspiration.getByLabel('Aptitude inspirée', { exact: true }).selectOption('arme1');
        await inspiration.getByRole('button', { name: 'Inspirer', exact: true }).click();
        await expect(inspiration.locator('[data-inspiration-faite]')).toContainText('+30 % à Épée large');
        await photographier(panneau.locator('[data-suites-runequest]'), 'jeu-runequest-inspiration');
    } finally {
        await f.evaluate(() => {
            const w = window as unknown as { __hasardDOrigine?: () => number };
            if (w.__hasardDOrigine) Math.random = w.__hasardDOrigine;
        });
    }
    await panneau.locator('select').nth(0).selectOption('arme1');
    await expect(preparation.locator('[data-composition-runequest]')).toContainText('+ 30 inspiration (Haine (Empire lunar))');
    const progression = f.locator('[data-carte-du-jeu="magie-progression-runequest"]');
    await expect(progression.locator('[data-inspiration-en-cours]')).toContainText('Épée large +30 %');
    await expect(progression.locator('[data-coche="passion2"]')).toBeVisible();
    await photographier(progression, 'jeu-runequest-progression');
    // § 320, lot 1 (05/12) : la carte « La saison » (dessin A). Esquive 22 % s'entraîne, professionnelle :
    // 30 L (p. 417), payés sur 145 ; Marchandage se coche entre les aventures ; le POU est gagné.
    const saison = f.locator('[data-carte-du-jeu="saison-runequest"]');
    await saison.getByRole('button', { name: 'Entraînement', exact: true }).click();
    await saison.getByLabel('Aptitude de la saison', { exact: true }).selectOption('esquive');
    await saison.getByLabel('Catégorie de l’entraînement', { exact: true }).selectOption('professionnelle');
    await expect(saison.getByLabel('Coût de l’activité', { exact: true })).toHaveValue('30');
    await saison.getByRole('button', { name: 'Commencer', exact: true }).click();
    await expect(saison.locator('[data-activite-en-cours]')).toContainText('entraînement — Esquive, 30 L payés');
    await expect(saison.locator('[data-lunars]')).toHaveCount(0);
    await saison.getByLabel('Compétence entre les aventures', { exact: true }).selectOption('marchandage');
    await saison.locator('[data-coches-de-la-saison]').getByRole('button', { name: 'Cocher', exact: true }).click();
    await expect(saison.locator('[data-compteur-entre]')).toHaveText('1 / 4');
    await saison.getByRole('checkbox', { name: 'Test de gain de POU gagné cette saison' }).check();
    await expect(saison.locator('[data-coche-saison="pou"]')).toContainText('POU 15 : 30 %');
    await photographier(saison, 'jeu-runequest-saison');
    // Tous les dés à la moitié : D100 51, D6 4, D3 2. La Haine (90 %) rate, Marchandage réussit,
    // le POU rate (51 contre 30 %), l'entraînement donne 4 − 1 = +3 %, sans test.
    await f.evaluate(() => {
        const w = window as unknown as { __hasardDOrigine?: () => number };
        w.__hasardDOrigine = Math.random;
        Math.random = () => 0.5;
    });
    try {
        await saison.getByRole('button', { name: 'Lancer la fin de saison (4)', exact: true }).click();
        await expect(saison.locator('[data-ligne-saison="__activite"]')).toContainText('+3 % → 25 %');
        await saison.locator('[data-ligne-saison="__activite"]').getByRole('button', { name: 'Confirmer', exact: true }).click();
        await expect(saison.locator('[data-ligne-saison="__activite"]')).toContainText('écrit');
    } finally {
        await f.evaluate(() => {
            const w = window as unknown as { __hasardDOrigine?: () => number };
            if (w.__hasardDOrigine) Math.random = w.__hasardDOrigine;
        });
    }
    await photographier(saison, 'jeu-runequest-fin-de-saison');
    // RQ-A5 (03/11) : les attributs de Vasana, que le livre calcule p. 54-59.
    const attributs = f.locator('[data-carte-du-jeu="attributs-runequest"]');
    await expect(attributs.locator('[data-derive="pv-max"]')).toContainText('identique');
    await expect(attributs.locator('[data-derive="categorie-communication"]')).toContainText('+10 %');
    await photographierLePanneau(attributs, 'jeu-runequest-attributs');

    // La fiche HTML runequest-fr (30/10), remplie depuis GM-OS par la correspondance.
    await ongletDeLaFiche(f, 'Fiche du jeu');
    // Le moteur des fiches pèse 53 Mo : « Ouverture de la fiche… » dure plus de 15 s (comme Pendragon).
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 60_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toHaveValue('Vasana', { timeout: 60_000 });
    await expect(ficheHtml.locator('[data-key="attributes.power"]')).toHaveValue('15');
    await expect(ficheHtml.locator('[data-key="weapons.melee.0.name"]')).toHaveValue('Épée large');
    await expect(ficheHtml.locator('[data-key="runes.air.level"]')).toHaveValue('90');
    await expect(ficheHtml.locator('[data-key="passions.1.name"]')).toHaveValue('Haine (Empire lunar)');
    await expect(ficheHtml.locator('[data-key="locations.chest.hp"]')).toHaveValue('5');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-runequest-fiche');

    // Les coups localisés dans Combat-OS (30/10) : 8 au bras gauche (3 PV, 2 d'armure) — 6, le double.
    await ecrireLaFiche(c, { pa_bras_gauche: 2, pa_tete: 2, pa_poitrine: 3, pa_abdomen: 3 });
    const carte = await entrerEnCombat(c);
    const coups = carte.locator('[data-coups-localises]');
    await expect(coups).toBeVisible();
    await coups.locator('[data-zone="bras-gauche"]').click();
    await coups.getByLabel('Dégâts du coup', { exact: true }).fill('8');
    await coups.getByRole('button', { name: 'Encaisser', exact: true }).click();
    await expect(coups.locator('[data-zone="bras-gauche"]')).toHaveText('Bras gauche -3/3 · PA 2');
    await expect.poll(() => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState()
        .players.flatMap(p => p.characters).find(ch => ch.id === id)?.hp, c.personnage)).toBe(6);
    await photographier(carte, 'jeu-runequest-coups-localises');
    // § 317 : un bras au double en un seul coup neutralise Vasana, qui n'agirait pas aux rangs d'action (p. 148).
    await expect(carte.locator('[data-etat-de-blessure="neutralise"]')).toBeVisible();
    await ecrireLaFiche(c, { degats_bras_gauche: 0, points_de_vie: 12 });
    await expect(carte.locator('[data-etat-de-blessure="neutralise"]')).toHaveCount(0);

    // RQ-A4 (03/11) : les rangs d'action — Vasana à l'épée large (RA 7) après 3 m, un broo qui dégaine (9 + 5 = 14).
    await f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().addCombatant(
        { name: 'Broo', init: 0, isPlayer: false, faction: 'enemy', statuses: [], sheetData: { dex: 9, ra_dex: 3, ra_tai: 1 } } as never));
    const rangs = f.locator('section[aria-label="Rangs d’action de RuneQuest"]');
    await expect(rangs).toBeVisible({ timeout: 15_000 });
    await rangs.getByLabel(`Déplacement de ${c.nom}`, { exact: true }).fill('1');
    await rangs.getByLabel('RA de l’arme de Broo', { exact: true }).fill('9');
    await rangs.getByLabel('Préparations de Broo', { exact: true }).fill('1');
    await expect(rangs.getByLabel(`Déclaration de ${c.nom}`).locator('[data-rang-runequest]')).toHaveText('RA 8 = 7 arme + 1 déplacement');
    await expect(rangs.getByLabel('Déclaration de Broo').locator('[data-rang-runequest]')).toContainText('RA 14 : au-delà de 12');
    await rangs.getByRole('button', { name: 'Ordonner le round' }).click();
    // La notification du coup localisé dure trois secondes : elle couvrirait le panneau.
    await f.waitForTimeout(3_500);
    await photographierLePanneau(rangs, 'jeu-runequest-rangs-d-action');

    // RQ-A9 (05/12, registre § 317) : les blessures qui durent. Au round 2, le broo prend 4 à
    // l'abdomen (4 PV) : hors d'usage, il tombe au sol et se vide de son sang en 50 rounds
    // (p. 137, 147). Au round 5, il lui en reste 47 ; son attaque à la lance est divisée par deux.
    const broo = await f.evaluate(() => {
        const combat = (window as unknown as Fenetre).useCombatStore;
        const b = combat.getState().combatants.find(x => x.name === 'Broo')!;
        combat.getState().updateCombatant(b.id, { hp: 14, hpMax: 14, sheetData: { ...b.sheetData,
            points_de_vie: 14, pv_max: 14, arme1_nom: 'Lance courte', arme1: 50, arme1_degats: '1D6+1', arme1_ra: 2,
            pv_jambe_droite: 5, pv_jambe_gauche: 5, pv_abdomen: 4, pv_poitrine: 6, pv_bras_droit: 4, pv_bras_gauche: 4, pv_tete: 5 } });
        combat.setState({ round: 2 });
        return b.id;
    });
    const carteDuBroo = f.locator(`[data-combattant="${broo}"]`);
    const coupsDuBroo = carteDuBroo.locator('[data-coups-localises]');
    await expect(coupsDuBroo).toBeVisible();
    await coupsDuBroo.locator('[data-zone="abdomen"]').click();
    await coupsDuBroo.getByLabel('Dégâts du coup', { exact: true }).fill('4');
    await coupsDuBroo.getByRole('button', { name: 'Encaisser', exact: true }).click();
    const blessures = carteDuBroo.locator('[data-blessures-qui-durent]');
    await expect(blessures.locator('[data-etat-de-blessure="au-sol"]')).toContainText('abdomen hors d’usage');
    await f.evaluate(() => (window as unknown as Fenetre).useCombatStore.setState({ round: 5 }));
    await expect(blessures.locator('[data-hemorragie="abdomen"] [data-rounds-restants]')).toHaveAttribute('data-rounds-restants', '47');
    await f.waitForTimeout(3_500);
    await photographier(carteDuBroo, 'jeu-runequest-blessures');
    await carteDuBroo.getByRole('button', { name: 'Fiche', exact: true }).click();
    const jetDuBroo = f.locator('[data-jet-du-combattant]');
    const panneauDuBroo = jetDuBroo.locator('[data-panneau-de-jet]');
    await expect(panneauDuBroo).toBeVisible({ timeout: 15_000 });
    await panneauDuBroo.locator('select').nth(0).selectOption('arme1');
    const preparationDuBroo = panneauDuBroo.locator('[data-preparation-runequest]');
    await expect(preparationDuBroo.locator('[data-au-sol]')).toContainText('Broo est au sol — abdomen hors d’usage');
    await expect(preparationDuBroo.locator('[data-composition-runequest]')).toContainText('÷ 2 au sol');
    await expect(preparationDuBroo.locator('[data-composition-runequest]')).toContainText('25 %');
    await photographier(preparationDuBroo, 'jeu-runequest-au-sol');
    await f.keyboard.press('Escape');
    await expect(jetDuBroo).toHaveCount(0);
    // Suite du 05/12 (David : « oui, fais-le pour la fiche du personnage ») : la carte de Vasana vise
    // le broo au sol ; son jet, lancé depuis sa fiche, reçoit +40 % (p. 147).
    await f.evaluate(({ id, broo }) => {
        const combat = (window as unknown as Fenetre).useCombatStore.getState();
        combat.updateCombatant(combat.combatants.find(x => x.sourcePlayerId === id)!.id, { targetId: broo });
    }, { id: c.personnage, broo });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('arme1');
    await expect(preparation.locator('[data-cible-au-sol]')).toContainText('Broo est au sol : +40 % pour qui l’attaque (p. 147).');
    await expect(preparation.locator('[data-composition-runequest]')).toContainText('+ 40 cible au sol');
    await expect(preparation.locator('[data-au-sol]')).toHaveCount(0);
    await photographier(preparation, 'jeu-runequest-cible-au-sol');
    await sceneDuTempsSacre(c);
    await ouvrirLeModule(gmos, 'Combat-OS');

    // RQ-A7 (04/12, registre § 315, pilote 2.4.0) : le combat spirituel. Une ombre paraît contre
    // Vasana (Combat spirituel 75 %, 1D6+3) ; Vasana tire 12, une spéciale, l'ombre 64 contre 50 % :
    // l'ombre perd deux fois 1D6+3 PM sur ses 20, sans tomber à 0 (p. 368).
    if (!c.pilote.gameDriver.combat?.combatSpirituel) return;
    await ecrireLaFiche(c, { combat_spirituel: 75, degats_spirituels: '1D6+3', danse_spirituelle: 60 });
    const spirituel = f.locator('section[data-combat-spirituel]');
    await expect(spirituel).toBeVisible({ timeout: 15_000 });
    // RQ-A13 (06/12, registre § 325, pilote 2.7.0) : les esprits du livre. Le wyter d'un clan
    // (p. 184-185), aux moyennes puis aux dés : chaque dé tombe sur 4, POU 6D6+6 = 30, CHA 4D6 = 16.
    if (c.pilote.gameDriver.combat?.combatSpirituel?.esprits?.length) {
        await spirituel.getByRole('button', { name: 'Faire paraître un esprit', exact: true }).click();
        await spirituel.getByLabel('Esprit du livre', { exact: true }).selectOption('wyter');
        await spirituel.getByLabel('Taille de l’esprit', { exact: true }).selectOption('Temple mineur, clan ou régiment (250–1 000 membres)');
        await expect(spirituel.getByLabel('POU de l’esprit', { exact: true })).toHaveValue('27');
        try {
            await f.evaluate(() => {
                const w = window as unknown as { __hasardDOrigine?: () => number };
                w.__hasardDOrigine = Math.random;
                Math.random = () => 0.5;
            });
            await spirituel.getByRole('button', { name: 'Tirer les dés', exact: true }).click();
        } finally {
            await f.evaluate(() => {
                const w = window as unknown as { __hasardDOrigine?: () => number };
                if (w.__hasardDOrigine) Math.random = w.__hasardDOrigine;
            });
        }
        await expect(spirituel.locator('[data-tirage-de-l-esprit]')).toHaveText('POU 6D6+6 = 30 ; CHA 4D6 = 16');
        await expect(spirituel.locator('[data-aptitudes-de-l-esprit]')).toContainText('Bestiaire de Glorantha, p. 184');
        await photographierLePanneau(spirituel, 'jeu-runequest-esprits-du-livre');
        // Refermé, le formulaire garde sa saisie ; la scène suivante la récrit champ par champ.
        await spirituel.getByRole('button', { name: 'Faire paraître un esprit', exact: true }).click();
    }
    await spirituel.getByRole('button', { name: 'Faire paraître un esprit', exact: true }).click();
    await spirituel.getByLabel('Nom de l’esprit', { exact: true }).fill('Ombre du tumulus');
    await spirituel.getByLabel('POU de l’esprit', { exact: true }).fill('20');
    await spirituel.getByLabel('CHA de l’esprit', { exact: true }).fill('12');
    await spirituel.getByLabel('Combat spirituel de l’esprit', { exact: true }).fill('50');
    await spirituel.getByLabel('Engager l’esprit contre', { exact: true }).selectOption({ label: c.nom });
    await spirituel.getByRole('button', { name: 'Paraître', exact: true }).click();
    const paire = spirituel.locator(`section[aria-label="Paire Ombre du tumulus ⟷ ${c.nom}"]`);
    await expect(paire).toBeVisible();
    await expect(paire.locator('[data-cote="esprit"] [data-pm]')).toHaveText('20/20');
    await paire.getByLabel('D100 de Ombre du tumulus', { exact: true }).fill('64');
    await paire.getByLabel(`D100 de ${c.nom}`, { exact: true }).fill('12');
    await paire.getByRole('button', { name: 'Résoudre au RA 12', exact: true }).click();
    await expect(paire.locator('[data-issue]')).toContainText(`${c.nom} l’emporte`);
    await expect(paire.locator('[data-deja-resolue]')).toBeVisible();
    await expect(paire.locator('[data-cote="esprit"] [data-pm]')).not.toHaveText('20/20');
    await expect(paire.locator('[data-zero-pm]')).toHaveCount(0);
    await f.waitForTimeout(1_000);
    await photographierLePanneau(spirituel, 'jeu-runequest-combat-spirituel');

    // RQ-A8 (05/12, registre § 316, pilote 2.5.0) : frapper un esprit, et son butin. Un Fantôme
    // (POU 7, Combat spirituel 40 %, Soins 2 et Démoralisation) paraît sans engager ; Vasana le frappe
    // de son épée large enchantée à 40, le fantôme tire 64 : 1D8+1 sans bonus = 7, ses 7 PM tombent
    // à 0 (p. 369-370). Au panneau, le butin : Vasana, qui connaît Soins 1, apprend Soins 2 (p. 368).
    if (!c.pilote.gameDriver.combat?.combatSpirituel?.sorts) return;
    await ecrireLaFiche(c, { sorts_spirituels: 'Disruption\nSoins 1', limite_magie_spirituelle: 13 });
    await spirituel.getByRole('button', { name: 'Faire paraître un esprit', exact: true }).click();
    await spirituel.getByLabel('Nom de l’esprit', { exact: true }).fill('Fantôme');
    await spirituel.getByLabel('POU de l’esprit', { exact: true }).fill('7');
    await spirituel.getByLabel('CHA de l’esprit', { exact: true }).fill('8');
    await spirituel.getByLabel('Combat spirituel de l’esprit', { exact: true }).fill('40');
    await spirituel.getByLabel('Sorts de l’esprit', { exact: true }).fill('Soins 2, Démoralisation');
    await spirituel.getByRole('button', { name: 'Paraître', exact: true }).click();
    await expect.poll(() => f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState()
        .combatants.find(x => x.name === 'Fantôme')?.sheetData?.sorts_spirituels)).toBe('Soins 2, Démoralisation');

    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('arme1');
    try {
        await f.evaluate(() => {
            const w = window as unknown as { __hasardDOrigine?: () => number };
            w.__hasardDOrigine = Math.random;
            // d100 : 4 puis 0 (40) ; dégâts : d8 6.
            const file = [0.401, 0.001, 0.626];
            Math.random = () => file.shift() ?? 0.5;
        });
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        const frappe = panneau.locator('[data-frapper-l-esprit]');
        await expect(frappe).toBeVisible();
        await frappe.getByLabel('Esprit frappé', { exact: true }).selectOption({ label: 'Fantôme — CS 40 % · PM 7/7' });
        await frappe.getByLabel('Qui frappe l’esprit', { exact: true }).selectOption({ label: c.nom });
        await frappe.getByLabel('D100 de l’esprit', { exact: true }).fill('64');
        await expect(frappe.locator('[data-issue-esprit]')).toContainText('L’attaque passe.');
        await expect(frappe.locator('[data-formule-esprit]')).toHaveText('1D8+1');
        await frappe.getByRole('button', { name: 'Lancer les dégâts', exact: true }).click();
        await expect(frappe.getByLabel('PM retirés à l’esprit', { exact: true })).toHaveValue('7');
        await frappe.getByRole('button', { name: 'Frapper l’esprit', exact: true }).click();
        await expect(frappe.locator('[data-zero-pm-esprit]')).toContainText(`Vaincu par ${c.nom}`);
        await f.waitForTimeout(3_500);
        await photographierLePanneau(panneau.locator('[data-suites-runequest]'), 'jeu-runequest-frapper-un-esprit');
    } finally {
        await f.evaluate(() => {
            const w = window as unknown as { __hasardDOrigine?: () => number };
            if (w.__hasardDOrigine) Math.random = w.__hasardDOrigine;
        });
    }

    await ouvrirLeModule(gmos, 'Combat-OS');
    const butin = f.locator('section[aria-label="Butin de Fantôme"]');
    await expect(butin).toBeVisible({ timeout: 15_000 });
    await expect(butin.locator('[data-vainqueur]')).toHaveText(`Vaincu par ${c.nom}`);
    await expect(butin.locator('[data-rappel-limite]')).toContainText('Disruption, Soins 1 · limite (CHA) 13');
    await expect(butin.locator('[data-deja-connu]')).toBeVisible();
    await photographierLePanneau(spirituel, 'jeu-runequest-butin');
    await butin.getByRole('button', { name: 'Apprendre le sort', exact: true }).click();
    await expect(butin).toHaveAttribute('data-butin-pille');
    await expect.poll(() => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState()
        .players.flatMap(p => p.characters).find(ch => ch.id === id)?.sheetData?.sorts_spirituels, c.personnage))
        .toBe('Disruption\nSoins 1\nSoins 2 (appris de Fantôme)');

    // RQ-A10 (05/12, registre § 319) : la possession et l'exorcisme. Au round suivant, l'ombre tire 01
    // (critique), Vasana 90 : ses 2 PM tombent à 0 (p. 368). Le meneur choisit la possession dominante
    // (p. 370) : l'ombre quitte le plateau, la carte et la fiche de Vasana portent le bandeau, le repos
    // ne rend plus de PM. Vishi, chaman, l'exorcise (p. 358) : l'ombre reparaît, engagée contre lui.
    await ecrireLaFiche(c, { points_de_magie: 2 });
    const { vasana } = await f.evaluate(id => {
        const combat = (window as unknown as Fenetre).useCombatStore;
        combat.setState({ round: combat.getState().round + 1 });
        combat.getState().addCombatant({ name: 'Vishi', init: 0, isPlayer: false, faction: 'player', statuses: [],
            sheetData: { pou: 14, cha: 13, points_de_magie: 14, pm_max: 14, combat_spirituel: 90, degats_spirituels: '1D6+6' } } as never);
        return { vasana: combat.getState().combatants.find(x => x.sourcePlayerId === id)!.id };
    }, c.personnage);
    await paire.getByLabel('D100 de Ombre du tumulus', { exact: true }).fill('1');
    await paire.getByLabel(`D100 de ${c.nom}`, { exact: true }).fill('90');
    await paire.getByRole('button', { name: 'Résoudre au RA 12', exact: true }).click();
    const vulnerable = spirituel.locator(`section[data-vulnerable="${vasana}"]`);
    await expect(vulnerable).toBeVisible();
    await expect(vulnerable).toContainText('0 PM face à Ombre du tumulus (p. 368, 370)');
    await f.waitForTimeout(3_500);
    await photographierLePanneau(spirituel, 'jeu-runequest-vulnerable');
    await vulnerable.getByRole('button', { name: 'Possession dominante', exact: true }).click();
    await expect(vulnerable).toHaveCount(0);
    const possessionDeVasana = f.locator(`[data-combattant="${vasana}"] [data-possession]`);
    await expect(possessionDeVasana.locator('[data-bandeau-de-possession="dominante"]')).toContainText('Possession dominante — Ombre du tumulus');
    await expect(f.locator('section[aria-label^="Paire Ombre du tumulus"]')).toHaveCount(0);
    await photographier(possessionDeVasana, 'jeu-runequest-possession');
    await possessionDeVasana.getByLabel(/Qui affronte le possesseur/).selectOption({ label: 'Vishi' });
    await possessionDeVasana.getByRole('button', { name: 'Exorciser', exact: true }).click();
    await expect(possessionDeVasana.locator('[data-exorcisme-en-cours]')).toHaveText('Exorcisme en cours : Vishi affronte Ombre du tumulus au combat spirituel.');
    await expect(spirituel.locator('section[aria-label="Paire Ombre du tumulus ⟷ Vishi"]')).toBeVisible();
    await photographier(possessionDeVasana, 'jeu-runequest-exorcisme');

    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const magie = f.locator('[data-carte-du-jeu="magie-progression-runequest"]');
    await expect(magie.locator('[data-bandeau-de-possession="dominante"]')).toBeVisible({ timeout: 15_000 });
    await expect(magie.getByRole('button', { name: /Repos de 6 h/ })).toBeDisabled();
    await expect(magie.locator('[data-recuperation-bloquee]')).toContainText('l\'hôte ne récupère pas de PM (p. 370)');
    await photographier(magie, 'jeu-runequest-possession-fiche');
}

/**
 * **Le Temps sacré** de RuneQuest (RQ-A12, registre § 320, lot 2, 06/12/2026) : l'année de Vasana, de la
 * Vénération à « Clore l'année ». Appelé avant le combat spirituel, que le pilote peut ne pas déclarer ;
 * la fiche reprend ensuite ses PM, ses PR et ses lunars.
 */
async function sceneDuTempsSacre(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    if (!c.pilote.gameDriver.jet?.runequest?.saison) return;
    const avant = await f.evaluate(id => {
        const s = (window as unknown as Fenetre).useSessionOSStore.getState();
        const d = s.players.flatMap(p => p.characters).find(ch => ch.id === id)!.sheetData as Record<string, unknown>;
        return { points_de_magie: d.points_de_magie, points_de_rune: d.points_de_rune, richesse_lunars: d.richesse_lunars };
    }, c.personnage);
    // Ouvert depuis la carte de la campagne (dessin B).
    // Vasana, initiée d'Orlanth (Vénération 70 %), 39 ans, guerrière libre, Bataille 50 %. Tous les dés à
    // la moitié (D100 51, D6 4, D3 2) : Vénération réussie, POU raté ; récoltes 51 − 10 − 10 = 31,
    // mauvaises ; Bataille 51 / 50, échec, 30 L ; 40 ans, 2D6 = 8, rien ; un garçon ; augures ordinaires.
    await ecrireLaFiche(c, { culte_rang: 'Initiée', veneration: 70, points_de_magie: 15, points_de_rune: 1, age: 39, niveau_de_vie: 'Libre', bataille: 50 });
    await vue(c.campagne, 'cockpit');
    await f.getByRole('button', { name: /Temps sacré/ }).first().click();
    const tempsSacre = f.locator('[data-vue-temps-sacre]');
    await expect(tempsSacre).toBeVisible({ timeout: 15_000 });
    await tempsSacre.getByLabel("Augures de l'année", { exact: true }).selectOption('mauvais');
    await tempsSacre.getByRole('button', { name: "Ouvrir l'an 1625", exact: true }).click();
    const ligneDeVasana = tempsSacre.locator(`[data-ligne-temps-sacre="${c.personnage}"]`);
    await f.evaluate(() => {
        const w = window as unknown as { __hasardDOrigine?: () => number };
        w.__hasardDOrigine = Math.random;
        Math.random = () => 0.5;
    });
    try {
        await tempsSacre.getByRole('button', { name: 'Lancer — Vasana', exact: true }).click();
        await expect(ligneDeVasana).toContainText('Vénération 51 / 70 %');
        await photographier(tempsSacre, 'jeu-runequest-temps-sacre');
        await tempsSacre.getByRole('button', { name: 'Confirmer — Vasana', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Phase suivante : Quête héroïque', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Pas de quête', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Phase suivante : Récoltes', exact: true }).click();
        await tempsSacre.getByRole('checkbox', { name: /Raid limité/ }).check();
        await tempsSacre.getByRole('button', { name: 'Lancer les récoltes', exact: true }).click();
        await expect(tempsSacre.locator('[data-ligne-temps-sacre="region"]')).toContainText('51 − 20 = 31 : mauvaises, revenus −30 %');
        await tempsSacre.getByRole('button', { name: 'Confirmer', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Phase suivante : Revenus', exact: true }).click();
        await expect(tempsSacre.getByLabel('Occupation — Vasana', { exact: true })).toHaveValue('guerrier');
        await tempsSacre.getByRole('button', { name: 'Lancer — Vasana', exact: true }).click();
        await expect(ligneDeVasana).toContainText('Bataille 51 / 50 %');
        await photographier(tempsSacre, 'jeu-runequest-temps-sacre-revenus');
        await tempsSacre.getByRole('button', { name: 'Confirmer — Vasana', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Phase suivante : Vieillissement', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Lancer — Vasana', exact: true }).click();
        await expect(ligneDeVasana).toContainText('Âge 39 → 40 ; 2D6 = 8');
        await tempsSacre.getByRole('button', { name: 'Confirmer — Vasana', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Phase suivante : Famille', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Lancer — Vasana', exact: true }).click();
        await expect(ligneDeVasana).toContainText('un enfant (un garçon)');
        await tempsSacre.getByRole('button', { name: 'Confirmer — Vasana', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Phase suivante : Augures', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Tirer les augures', exact: true }).click();
        await tempsSacre.getByRole('button', { name: 'Confirmer', exact: true }).click();
    } finally {
        await f.evaluate(() => {
            const w = window as unknown as { __hasardDOrigine?: () => number };
            if (w.__hasardDOrigine) Math.random = w.__hasardDOrigine;
        });
    }
    await expect(tempsSacre.locator('[data-bilan-de-l-annee]')).toContainText("Augures de l'an prochain : 51, ordinaires");
    await photographier(tempsSacre, 'jeu-runequest-temps-sacre-bilan');
    await tempsSacre.getByRole('button', { name: "Clore l'année 1625", exact: true }).click();
    await expect(tempsSacre.getByRole('button', { name: "Ouvrir l'an 1626", exact: true })).toBeVisible();
    await ecrireLaFiche(c, avant);
}

/**
 * **Degenesis** (2026-10-30) : l'attaque de Falberg réglée comme au livre — PHY+Corps à
 * corps 7, deux pas rapides (−2D), un point d'Égo (+1D) —, le résultat, la fiche HTML
 * reliée, puis 14 dégâts dans Combat-OS : 12 Blessures superficielles et 2 Traumatismes.
 */
async function scenesDeDegenesis(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('physique');
    await panneau.locator('select').nth(1).selectOption('corps_a_corps');
    const preparation = panneau.locator('[data-preparation-degenesis]');
    await preparation.getByRole('button', { name: 'Difficile (4)', exact: true }).click();
    await preparation.getByRole('button', { name: 'Déplacement de plus de 2 m −2D', exact: true }).click();
    await preparation.getByLabel('Égo dépensé', { exact: true }).selectOption('1');
    await expect(preparation.locator('[data-composition-degenesis]')).toContainText("Valeur d'action 7 −2D +1D d'Égo = 6 : 6 dés");
    await photographier(preparation, 'jeu-degenesis-preparation');
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await expect(panneau.getByText(/^(Réussite|Échec)/).first()).toBeVisible();
    await expect.poll(() => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState()
        .players.flatMap(p => p.characters).find(ch => ch.id === id)?.sheetData?.ego_jauge, c.personnage)).toBe(7);

    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 15_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toHaveValue('Falberg', { timeout: 30_000 });
    await expect(ficheHtml.locator('[data-key="identity.cult"]')).toHaveValue('Spitaliers');
    await expect(ficheHtml.locator('[data-key="weapons.0.name"]')).toHaveValue('Épée Preservalis');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-degenesis-fiche');

    // Les deux pistes (30/10) : 14 dégâts, 12 Blessures superficielles ((4 + 2) × 2) et 2 Traumatismes.
    const carte = await entrerEnCombat(c, 14);
    await expect.poll(() => f.evaluate(id => {
        const ch = (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p => p.characters).find(x => x.id === id);
        return [ch?.sheetData?.blessures_superficielles, ch?.sheetData?.traumatismes, ch?.hp];
    }, c.personnage)).toEqual([12, 2, 5]);
    await photographier(carte, 'jeu-degenesis-sante');

    // DEG-A1 et DEG-A2 (03/11) : le round — Falberg dépense 2 Égo, l'Usudi sans fiche dit sa réserve —,
    // puis l'attaque à l'épée (+1D de maniabilité), l'esquive de l'Usudi (une action) et les dégâts nets.
    await ecrireLaFiche(c, { force: 3, arme1_maniabilite: '+1D' });
    await f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().addCombatant(
        { name: 'Usudi', init: 0, isPlayer: false, faction: 'enemy', statuses: [],
            sheetData: { agilite: 3, mobilite: 2, armure1: 'Chemise de mailles', armure1_valeur: 2, armure2: 'Cuir', armure2_valeur: 1 } } as never));
    const round = f.locator('section[aria-label="Round de Degenesis"]');
    await expect(round).toBeVisible({ timeout: 15_000 });
    await round.getByLabel(`Égo de ${c.nom}`, { exact: true }).selectOption('2');
    await round.getByLabel('PSY + Réactivité de Usudi', { exact: true }).fill('4');
    const hasard = async (r: number, action: () => Promise<void>) => {
        await f.evaluate(r => { const w = window as unknown as { hasardDeg?: () => number }; w.hasardDeg = Math.random; Math.random = () => r; }, r);
        try { await action(); } finally { await f.evaluate(() => { Math.random = (window as unknown as { hasardDeg: () => number }).hasardDeg; }); }
    };
    // Tous les dés à 6 : PSY 3 + Réactivité 2 + 2 Égo − 2 Traumatismes = cinq dés, cinq déclencheurs, trois actions.
    await hasard(0.99, () => round.getByRole('button', { name: 'Lancer l’initiative' }).click());
    await expect.poll(() => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState()
        .players.flatMap(p => p.characters).find(ch => ch.id === id)?.sheetData?.ego_jauge, c.personnage)).toBe(5);

    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const attaque = f.locator('[data-panneau-de-jet]').first();
    await attaque.locator('select').nth(0).selectOption('physique');
    await attaque.locator('select').nth(1).selectOption('corps_a_corps');
    const prep = attaque.locator('[data-preparation-degenesis]');
    await prep.getByLabel('Arme de l’attaque', { exact: true }).selectOption('arme1');
    await expect(prep.locator('[data-ego-de-l-initiative]')).toContainText('+2D');
    await expect(prep.locator('[data-composition-degenesis]')).toContainText("Valeur d'action 7 +1D (dont +1D de maniabilité) +2D d'Égo −2D de Traumatismes = 8 : 8 dés");
    // Tous les dés à 4 : huit succès, aucun déclencheur.
    await hasard(0.6, () => attaque.getByRole('button', { name: 'Lancer', exact: true }).click());
    const bloc = attaque.locator('[data-attaque-degenesis]');
    await expect(bloc).toBeVisible();
    await bloc.getByRole('button', { name: 'Défense active', exact: true }).click();
    await bloc.getByLabel('Défense active', { exact: true }).selectOption('esquive');
    await hasard(0.6, () => bloc.getByRole('button', { name: 'Lancer la défense (1 action)' }).click());
    await expect(bloc.locator('[data-issue-degenesis]')).toHaveText('Défense active : 5 succès contre 8 — touché.');
    await expect(bloc.locator('[data-coup-degenesis]')).toHaveText('8 − armure 2 = 6 → Blessures superficielles');
    await bloc.getByRole('button', { name: 'Porter le coup à Usudi' }).click();
    await expect(bloc.getByText('Porté à Usudi : 6 → Blessures superficielles.')).toBeVisible();
    await photographierLePanneau(attaque, 'jeu-degenesis-attaque');

    await ouvrirLeModule(gmos, 'Combat-OS');
    await expect(round).toBeVisible({ timeout: 15_000 });
    await f.waitForTimeout(3_500);
    await photographierLePanneau(round, 'jeu-degenesis-round');

    // DEG-A4 (04/11) : PHY + Force tout en 6, puis « Enchaîner un second test » ; le second, tout
    // en 4, reçoit les cinq déclencheurs reportés ; il verse à une action complexe et se confronte
    // à l'esquive de l'Usudi — égalité parfaite, Falberg a pris l'initiative et perd (p. 19-21).
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const lies = f.locator('[data-panneau-de-jet]').first();
    await lies.locator('select').nth(0).selectOption('physique');
    await lies.locator('select').nth(1).selectOption('force');
    await hasard(0.99, () => lies.getByRole('button', { name: 'Lancer', exact: true }).click());
    await lies.getByRole('button', { name: /Enchaîner un second test \(reporte 5 déclencheurs\)/ }).click();
    await expect(lies.locator('[data-report-recu]')).toContainText('Déclencheurs reportés (');
    await hasard(0.6, () => lies.getByRole('button', { name: 'Lancer', exact: true }).click());
    await expect(lies.locator('[data-combinaison-degenesis]')).toContainText('0 déclencheur + 5 reportés = 5 déclencheurs (p. 20).');
    await lies.locator('[data-action-complexe-degenesis] summary').click();
    await lies.getByLabel('Nom de l’action complexe', { exact: true }).fill('Dégager le chariot');
    await lies.getByLabel('Objectif de succès', { exact: true }).fill('20');
    await lies.getByRole('button', { name: 'Ouvrir', exact: true }).click();
    await lies.getByRole('button', { name: 'Verser 5 succès (5)' }).click();
    await expect(lies.locator('[data-cumul-action]')).toHaveText('5 / 20');
    await lies.locator('[data-confrontation-degenesis] summary').click();
    await lies.getByLabel('Adversaire', { exact: true }).selectOption({ label: 'Usudi' });
    await lies.getByLabel('Réserve de l’adversaire', { exact: true }).selectOption('agilite|mobilite');
    await hasard(0.6, () => lies.getByRole('button', { name: 'Lancer sa réserve' }).click());
    await lies.getByLabel('Qui a pris l’initiative', { exact: true }).selectOption('a');
    await expect(lies.locator('[data-issue-confrontation]')).toContainText(`égalité parfaite : ${c.nom} a pris l’initiative et perd, Usudi l’emporte (p. 20).`);
    await photographierLePanneau(lies, 'jeu-degenesis-jets-lies');

    // DEG-A3 (04/11) : Concentration et Pulsions toutes deux remplies ; le meneur retient
    // Concentration, la carte le dit, puis l'Égo maximal passe de 8 à 10 sans remplir la jauge.
    await ecrireLaFiche(c, { intellect: 3, concentration: 2, instinct: 2, pulsions: 1, ego_max: 8 });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const maxima = f.locator('[data-carte-du-jeu="maxima-degenesis"]');
    await expect(maxima).toBeVisible({ timeout: 15_000 });
    await maxima.getByLabel(/^Concentration/).check();
    await expect(maxima.locator('[data-contradiction-degenesis="ego"]')).toContainText('elles s’excluent (p. 26)');
    await expect(maxima.locator('[data-maximum="ego"]')).toContainText('(INT 3 + Concentration 2) × 2');
    await photographierLePanneau(maxima, 'jeu-degenesis-maxima');
    await maxima.getByRole('button', { name: 'Appliquer tout (1)' }).click();
    await expect.poll(() => f.evaluate(id => {
        const ch = (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p => p.characters).find(x => x.id === id);
        return [ch?.sheetData?.ego_max, ch?.sheetData?.ego_jauge];
    }, c.personnage)).toEqual([10, 5]);

    // DEG-A5 (04/11) : 11 Sporulations pour un maximum de 10 — le test du Germe, tout en 1, donne un
    // point permanent ; puis une Brûlure intense d'Argus (1D = 4) : Égo 5 → 9, Sporulation 11 → 15.
    await ecrireLaFiche(c, { sporulations_jauge: 11 });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const spores = f.locator('[data-carte-du-jeu="sporulation-degenesis"]');
    await expect(spores.locator('[data-sporulation-total]')).toHaveText('11 / 10', { timeout: 15_000 });
    await expect(spores.locator('[data-test-du-germe]')).toContainText('1 test, difficulté 1');
    await hasard(0.01, () => spores.getByRole('button', { name: 'Lancer', exact: true }).click());
    await expect(spores.locator('[data-seuils-sporulation]')).toContainText('Porteur du Germe');
    await spores.getByLabel('Chakra de la Brûlure', { exact: true }).selectOption('argus');
    await spores.getByLabel(/intense/).check();
    await hasard(0.5, () => spores.getByRole('button', { name: 'Inhaler', exact: true }).click());
    await expect(spores.locator('[data-stimulation-en-cours]')).toContainText('Argus, Puissance 4');
    await expect(spores.locator('[data-sporulation-total]')).toHaveText('15 / 10');
    await photographierLePanneau(spores, 'jeu-degenesis-sporulation');

    // DEG-A6 (04/11) : l'Usudi, sans fiche de campagne, se prépare au round (PHY 3, Résistance 2, PSY 2,
    // Égo 4) ; 12 dégâts passent ensuite par ses deux pistes. L'Argus de Falberg s'y lit.
    await ouvrirLeModule(gmos, 'Combat-OS');
    await expect(round).toBeVisible({ timeout: 15_000 });
    await round.getByText('Avant l’initiative').click();
    const usudi = round.locator('[data-adversaire-degenesis]').filter({ has: f.getByLabel('PHY de Usudi', { exact: true }) });
    await expect(usudi).toContainText('à préparer');
    await usudi.getByLabel('PHY de Usudi', { exact: true }).fill('3');
    await usudi.getByLabel('Résistance de Usudi', { exact: true }).fill('2');
    await usudi.getByLabel('PSY de Usudi', { exact: true }).fill('2');
    await usudi.getByLabel('Égo de Usudi', { exact: true }).fill('4');
    await usudi.getByRole('button', { name: 'Préparer', exact: true }).click();
    await expect(usudi.locator('[data-pistes-adversaire]')).toContainText('Usudi — Blessures 0 / 10 · Traumatismes 0 / 5 · Égo 4 / 4');
    await f.evaluate(() => {
        const s = (window as unknown as Fenetre).useCombatStore.getState();
        s.applyDamage(12, 'physique', [s.combatants.find(x => x.name === 'Usudi')!.id]);
    });
    await expect(usudi.locator('[data-pistes-adversaire]')).toContainText('Blessures 10 / 10 · Traumatismes 2 / 5');
    await expect(round.getByLabel(`Initiative de ${c.nom}`)).toContainText('Argus : +4D à l’initiative');
    await f.waitForTimeout(3_500);
    await photographierLePanneau(round, 'jeu-degenesis-adversaire');
}

/**
 * **COC** (2026-10-31) : l'attaque d'Amelia au couteau (+2) contre la DEF 14 d'un gangster,
 * une condition défavorable et un dé bonus — affaiblie par le coup de la scène commune (−3) ;
 * puis l'échelle du héros, et la fiche HTML reliée.
 */
async function scenesDeCoc(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    // COC-A2 : la scène commune a noirci 13 cases. Résoudre CON10 avant l’action suivante.
    const sante = f.locator('[data-sante-coc]');
    if (await sante.count()) {
        const carte = f.locator('[data-carte-du-jeu="suivi-coc"]');
        if (await carte.getAttribute('open') === null) await carte.locator('summary').first().click();
        const demande = sante.locator('[data-consequence-coc="affaibli"]');
        if (await demande.count()) {
            await demande.getByLabel('Résultat de CON').selectOption('true');
            await demande.getByRole('button', { name: 'Confirmer la conséquence' }).click();
        }
    }
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('arme1_attaque');
    const preparation = panneau.locator('[data-preparation-coc]');
    await expect(preparation.getByText('DEF de la cible', { exact: true })).toBeVisible();
    await preparation.getByLabel('Difficulté', { exact: true }).fill('14');
    await preparation.getByLabel('Conditions favorables moins défavorables', { exact: true }).fill('-1');
    await preparation.getByLabel('Dés bonus', { exact: true }).fill('1');
    await expect(preparation.locator('[data-composition-coc]')).toContainText('2d20, le meilleur + 2 − 2 (1 condition défavorable) − 3 (Affaibli) = − 3 au dé, contre 14');
    await photographier(preparation, 'jeu-coc-preparation');
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    const heros = panneau.locator('[data-heros-coc]');
    await expect(heros).toBeVisible();
    await heros.getByRole('button', { name: '+5 (1 échelon)', exact: true }).click();
    await expect.poll(() => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState()
        .players.flatMap(p => p.characters).find(ch => ch.id === id)?.sheetData?.echelle_evolution, c.personnage)).toBe(11);

    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 15_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toHaveValue('Amelia Steele', { timeout: 30_000 });
    await expect(ficheHtml.locator('[data-key="weapons.0.name"]')).toHaveValue('Couteau');
    await expect(ficheHtml.locator('[data-key="paths.2.name"]')).toHaveValue('Voie de la survie');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-coc-fiche');
}

async function scenesDeShadowrun(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('competence_1');
    await panneau.locator('select').nth(1).selectOption('agilite');
    const preparation = panneau.locator('[data-preparation-shadowrun]');
    // La rafale d'Iron : un risque fort à RR 1, sept dés de risque sur onze (p. 72).
    await preparation.getByRole('button', { name: 'Risquée (7)', exact: true }).click();
    await expect(preparation.locator('[data-composition-shadowrun]')).toContainText('11 dés, dont 7 de risque (action normale : 5)');
    await photographier(preparation, 'jeu-shadowrun-preparation');
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await expect(panneau.locator('[data-suites-shadowrun]')).toBeVisible();

    // SR-A1/A2/A3 (04/11/2026) : les cartes du pilote 2.1.0, en plus du jet historique.
    // Le parcours déterministe e2e/shadowrunAvance.spec.ts photographie un drain réel et la Matrice préparée.
    if (c.pilote.gameDriver.jet?.shadowrun?.suivi) {
        await photographier(f.locator('[data-carte-du-jeu="suivi-shadowrun"]'), 'jeu-shadowrun-suivi');
        await photographier(panneau.locator('[data-matrice-shadowrun]'), 'jeu-shadowrun-connexion');
    }
    // SR-A4/A5/A6 : les scènes remplies sont reproductibles dans shadowrunExtensions.spec.ts.
    if (c.pilote.gameDriver.jet?.shadowrun?.table) {
        await photographier(f.locator('[data-carte-du-jeu="planification-shadowrun"]'), 'jeu-shadowrun-planification-carte');
        await photographier(panneau.locator('[data-opposition-shadowrun]'), 'jeu-shadowrun-opposition-choix');
    }
    if (c.pilote.gameDriver.jet?.shadowrun?.rigging) {
        await photographier(f.locator('[data-carte-du-jeu="rigging-shadowrun"]'), 'jeu-shadowrun-rigging-carte');
    }

    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 15_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="identity.name"]')).toHaveValue('Iron', { timeout: 30_000 });
    await expect(ficheHtml.locator('[data-key="skills.0.name"]')).toHaveValue('Armes à distance (pistolets)');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-shadowrun-fiche');
}

async function scenesDeDune(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    const clotureDune = panneau.getByRole('button', { name: 'Terminer le test et conserver le reliquat', exact: true });
    if (await clotureDune.count()) await clotureDune.click();
    await panneau.locator('select').nth(0).selectOption('combat');
    await panneau.locator('select').nth(1).selectOption('devotion');
    const carnet = panneau.locator('[data-carnet-dune]');
    await carnet.locator('summary', { hasText: 'Principes, maximes et Détermination' }).click();
    await carnet.getByLabel('Maxime devotion', { exact: true }).fill('Je sers le bon vouloir de ma Maison.');
    await panneau.getByLabel('Maxime pertinente, validée à la table', { exact: true }).check();
    await panneau.getByLabel('Spécialisation pertinente', { exact: true }).check();
    await panneau.getByLabel('Marge de complication Dune').selectOption('2');
    await panneau.getByLabel('Impulsion bonus', { exact: true }).fill('2');
    await panneau.getByLabel('Assistant Dune', { exact: true }).fill('Nasir');
    await panneau.getByRole('button', { name: 'Ajouter l’assistant', exact: true }).click();
    const fenetre = await gmos.application.browserWindow(f);
    await fenetre.evaluate(w => w.setContentSize(1440, 1800));
    await photographier(panneau.locator('[data-preparation-dune]'), 'jeu-dune-preparation');
    await photographier(carnet, 'jeu-dune-principes');
    // La première prise générique a pu laisser un test ouvert : on le termine explicitement.
    await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await expect(panneau.locator('[data-suites-dune]')).toBeVisible();
    await photographier(panneau.locator('[data-suites-dune]'), 'jeu-dune-bilan');
    await clotureDune.click();

    await vue(c.campagne, 'modules-du-jeu');
    await f.locator('article').filter({ has: f.getByRole('heading', { name: 'Dune : conflits et Maison', exact: true }) })
        .getByRole('button', { name: 'Ouvrir le pupitre', exact: true }).click();
    await expect(f.locator('[data-plateau-dune]')).toBeVisible();
    const commande = async (id: string, charge: unknown) => {
        const r = await f.evaluate(async ({ campagne, id, charge }) => {
            const vue = await window.appBridge!.modulesDuJeu!.lire();
            return window.appBridge!.modulesDuJeu!.commander({ requeteId: crypto.randomUUID(), campagneId: campagne, moduleId: 'dune-conflits', contexte: vue.contexte, commande: { id, charge } });
        }, { campagne: c.campagne, id, charge });
        expect(r).toEqual({ ok: true });
    };
    await commande('cadre', { arene: 'intrigue', mode: 'architecte' });
    await commande('maison', { nom: 'Maison Vaeth', monde: 'Arrakis', domaines: 'Commerce d’épice', type: 1 });
    await commande('zone', { id: 'salon', nom: 'Le salon des négociants', visible: true, disposition: 'Neutre', desir: 'Écarter son associé', discipline: 6 });
    await commande('zone', { id: 'secretaire', nom: 'Le secrétaire', visible: true, disposition: 'Amical', desir: 'Quitter la Maison', discipline: 5 });
    await commande('lier', { zoneId: 'salon', autreId: 'secretaire' });
    await commande('atout', { id: 'contrat', nom: 'Contrat de transport', proprietaire: 'Irulan Vaeth', zone: 'salon', qualite: 1, visible: true, permanent: true, tangible: true });
    await photographier(f.locator('[data-plateau-dune]'), 'jeu-dune-plateau');
    // Le vrai Hub : le jet partage ses comptes avec le MJ et le plateau exclut les secrets.
    await commande('zone', { id: 'secret', nom: 'SECRET-COFFRE-DUNE', visible: false, desir: 'SECRET-DESIR-DUNE' });
    await commande('atout', { id: 'secret-atout', nom: 'SECRET-ATOUT-DUNE', visible: false, zone: 'secret' });
    await f.evaluate(({ campagne, personnage }) => {
        const s = (window as unknown as Fenetre).useSessionOSStore;
        s.setState(etat => ({ sessions: [{ ...etat.sessions[0], id: 'dune-seance-recette', campaignId: campagne, status: 'active', sessionEntityIds: [personnage], publicSummary: '' }] }));
    }, { campagne: c.campagne, personnage: c.personnage });
    await expect.poll(async () => {
        return f.evaluate(async ({ campagne, personnage }) => {
            const v = await window.appBridge!.modulesDuJeu!.lire();
            return window.appBridge!.modulesDuJeu!.autoriser({ campagneId: campagne, contexte: v.contexte, moduleId: 'dune-conflits', personnages: [personnage] });
        }, { campagne: c.campagne, personnage: c.personnage });
    }).toEqual({ ok: true });
    await f.evaluate(campagne => {
        const s = (window as unknown as Fenetre).useRessourcesDeTableStore.getState();
        (window as unknown as Fenetre).useRessourcesDeTableStore.setState({ reserves: { ...s.reserves, [campagne]: { impulsion: 6, menace: 4 } } });
    }, c.campagne);
    const navigateur = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
    try {
        const contexte = await navigateur.newContext({ viewport: { width: 360, height: 1100 }, isMobile: true, hasTouch: true, locale: 'fr-FR', serviceWorkers: 'block', reducedMotion: 'reduce' });
        await contexte.route('**/*', route => { const u = new URL(route.request().url()); return u.hostname === '127.0.0.1' || ['data:', 'blob:'].includes(u.protocol) ? route.continue() : route.abort(); });
        await contexte.addInitScript(() => {
            localStorage.setItem('gmos-tablet-uuid', 'dune-recette');
            const w = window as unknown as { messagesDune: string[] }; w.messagesDune = [];
            const Socket = window.WebSocket;
            window.WebSocket = class extends Socket { constructor(url: string | URL, protocoles?: string | string[]) { super(url, protocoles); this.addEventListener('message', e => w.messagesDune.push(String(e.data))); } };
        });
        const t = await contexte.newPage();
        await t.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
        await t.getByRole('button', { name: new RegExp(c.nom) }).click();
        await expect(t.getByText('Connecté', { exact: true })).toBeVisible();
        await t.getByTitle('Fiche Personnage', { exact: true }).click(); await ongletDeLaFiche(t, 'Lancer un test');
        const jet = t.locator('[data-panneau-de-jet]').first();
        await jet.locator('select').nth(0).selectOption('combat'); await jet.locator('select').nth(1).selectOption('devotion');
        for (const largeur of [360, 768, 1180]) {
            await t.setViewportSize({ width: largeur, height: 1100 });
            expect(await t.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
            await photographier(jet.locator('[data-preparation-dune]'), `jeu-dune-tablette-${largeur}`);
        }
        await jet.locator('div', { has: t.getByText('Dés', { exact: true }) }).last().locator('button').nth(1).click();
        await jet.getByRole('button', { name: 'Un point de plus en Menace', exact: true }).click();
        await jet.getByRole('button', { name: 'Lancer', exact: true }).click();
        await expect.poll(() => f.evaluate(campagne => (window as unknown as Fenetre).useRessourcesDeTableStore.getState().reserves[campagne].menace, c.campagne)).toBe(5);
        await jet.getByRole('button', { name: 'Terminer le test et conserver le reliquat', exact: true }).click();
        await t.reload(); await expect(t.getByText('Connecté', { exact: true })).toBeVisible();
        await t.getByTitle('Modules du jeu', { exact: true }).click();
        await t.getByRole('button', { name: 'Ouvrir Dune : conflits et Maison', exact: true }).click();
        const plateau = t.locator('[data-plateau-dune]'); await expect(plateau).toBeVisible();
        await expect(plateau.getByText('Le salon des négociants', { exact: true })).toBeVisible();
        await expect(plateau.getByText('Écarter son associé', { exact: false })).toHaveCount(0);
        expect(await t.evaluate(() => (window as unknown as { messagesDune: string[] }).messagesDune.join('\n'))).not.toContain('SECRET-');
        expect(await t.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await photographier(plateau, 'jeu-dune-plateau-tablette');
    } finally { await navigateur.close(); }
    await fenetre.evaluate(w => w.setContentSize(1440, 900));

    /*
      **La fiche HTML du personnage** (2026-10-25) : la maxime du suivi et une spécialisation de
      GM-OS doivent paraître sur la fiche, dans leurs cases — la maxime à son principe, la
      spécialisation dans la case de sa compétence.
    */
    await f.evaluate(({ id }) => {
        const s = (window as unknown as Fenetre).useSessionOSStore.getState();
        const joueur = s.players.find(p => p.characters.some(ch => ch.id === id))!;
        const pj = joueur.characters.find(ch => ch.id === id)!;
        const suivi = (pj.sheetData?._gmos_dune ?? {}) as Record<string, unknown>;
        s.updateCharacter(joueur.id, id, { sheetData: { ...pj.sheetData, specializations: ['Combat : Escrime', 'Mobilité : Pilotage'].join(String.fromCharCode(10)),
            _gmos_dune: { ...suivi, maximes: { ...(suivi.maximes as object ?? {}), devotion: 'La Maison avant tout' } } } });
    }, { id: c.personnage });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    await ongletDeLaFiche(f, 'Fiche du jeu');
    const creerLaFiche = f.getByRole('button', { name: /Créer une fiche pour/ });
    await expect(creerLaFiche).toBeEnabled({ timeout: 15_000 });
    await creerLaFiche.click();
    const ficheHtml = f.frameLocator('iframe').first();
    await expect(ficheHtml.locator('[data-key="drives.duty.statement"]')).toHaveValue('La Maison avant tout', { timeout: 30_000 });
    await expect(ficheHtml.locator('[data-key="skills.battle.focuses"]')).toHaveValue('Escrime');
    await expect(ficheHtml.locator('[data-key="skills.move.focuses"]')).toHaveValue('Pilotage');
    await f.waitForTimeout(1_000);
    await photographier(f.locator('body'), 'jeu-dune-fiche-pj');
}

async function scenesDeStarTrek(c: ContexteDeScene): Promise<void> {
    if (!(c.pilote.gameDriver as { jet?: { starTrek?: unknown } }).jet?.starTrek) return;
    const f = gmos.fenetre;
    const fenetre = await gmos.application.browserWindow(f);
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await fenetre.evaluate(w => w.setContentSize(1440, 2400));
    await panneau.getByRole('radio', { name: 'Attaque à distance', exact: true }).check();
    const prep = panneau.locator('[data-preparation-star-trek]');
    await prep.getByLabel('Nom de l’assistant').fill('Lt Varga');
    await prep.getByLabel('Seuil de l’assistant').fill('13');
    await prep.getByRole('button', { name: 'Ajouter', exact: true }).click();
    await prep.locator('label', { hasText: 'Aide du vaisseau' }).locator('input').check();
    await prep.locator('[data-marge-de-complication]').selectOption('2');
    await photographier(panneau.getByRole('region', { name: 'Préparer', exact: true }), 'jeu-star-trek-preparation');
    const blessure = panneau.locator('[data-blessure-infligee]');
    for (let i = 0; i < 40 && await blessure.count() === 0; i++) await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    await blessure.getByLabel('Gravité de l’arme').fill('4');
    await blessure.getByLabel('Létale').check();
    await photographier(panneau.getByRole('region', { name: 'Résultat', exact: true }), 'jeu-star-trek-suites');
    await photographier(f.locator('[data-carte-du-jeu="stress-star-trek"]'), 'jeu-star-trek-stress');
    const reputation = f.locator('[data-carte-du-jeu="reputation-star-trek"]');
    await reputation.getByLabel('La mission a-t-elle été couronnée de succès ?').check();
    await reputation.getByLabel('Avez-vous obéi aux ordres de vos supérieurs ?').check();
    await reputation.getByLabel('Avez-vous recouru à la force létale ?').check();
    await reputation.getByRole('button', { name: /^Jet de Réputation/ }).click();
    await photographier(reputation, 'jeu-star-trek-reputation');

    // Le pupitre de la bataille spatiale, dans l'habillage LCARS.
    await vue(c.campagne, 'modules-du-jeu');
    await expect(f.locator('[data-hub-consultation="modules-du-jeu-mj"]')).toBeVisible();
    await f.locator('article').filter({ has: f.getByRole('heading', { name: 'Bataille spatiale et tâches étendues', exact: true }) })
        .getByRole('button', { name: 'Ouvrir le pupitre', exact: true }).click();
    const pupitre = f.locator('[data-pupitre-operations]');
    await expect(pupitre).toBeVisible();
    const creer = async (nom: string, camp: string, envergure: string, arme?: [string, string]) => {
        const form = pupitre.locator('[data-nouveau-vaisseau]');
        if (!(await form.getAttribute('open') !== null)) await form.locator('summary').click();
        await form.getByLabel('Nom', { exact: true }).first().fill(nom);
        await form.locator('label', { hasText: 'Camp' }).locator('select').selectOption(camp);
        await form.getByLabel('Envergure', { exact: true }).fill(envergure);
        if (arme) {
            await form.getByLabel('Nom', { exact: true }).nth(1).fill(arme[0]);
            await form.getByLabel('Dégâts de base', { exact: true }).fill(arme[1]);
            await form.getByRole('button', { name: 'Ajouter l’arme', exact: true }).click();
        }
        await form.getByRole('button', { name: 'Créer le vaisseau', exact: true }).click();
        await expect(pupitre.locator('h3', { hasText: nom }).first()).toBeVisible();
    };
    await creer('U.S.S. Défiant', 'joueurs', '3', ['Canons phaseurs', '5']);
    await creer('Oiseau-de-proie', 'adverse', '3');
    const attaque = pupitre.locator('[data-attaque-spatiale]');
    const [attaquant, arme, cible] = await attaque.locator('select').all();
    await attaquant.selectOption({ label: 'U.S.S. Défiant' });
    await arme.selectOption({ label: 'Canons phaseurs' });
    await cible.selectOption({ label: 'Oiseau-de-proie' });
    await attaque.getByRole('button', { name: 'Appliquer les dégâts', exact: true }).click();
    await expect(pupitre.locator('[data-journal-operations] li').first()).toBeVisible();
    const tache = pupitre.locator('details', { hasText: 'NOUVELLE TÂCHE ÉTENDUE' });
    await tache.locator('summary').click();
    await tache.getByLabel('Nom', { exact: true }).fill('Rétablir les boucliers');
    await tache.getByRole('button', { name: 'Créer', exact: true }).click();
    await pupitre.locator('[data-tache-etendue]').getByRole('button', { name: 'Tâche réussie : cocher l’impact', exact: true }).click();
    await fenetre.evaluate(w => w.setContentSize(1440, 4800));
    await f.evaluate(() => window.scrollTo(0, 0));
    await photographier(pupitre, 'jeu-star-trek-bataille-spatiale');
    await fenetre.evaluate(w => w.setContentSize(1440, 900));
}

/**
 * **Potentiel GARDE Compétence** (Crimes, C1, 2026-10-22) : la spécialisation
 * cochée baisse le seuil à 7, puis un dé écarté entre dans la garde — le geste
 * d'un joueur qui échoue volontairement.
 */
async function scenesDeCrimes(c: ContexteDeScene): Promise<void> {
    if (!(c.pilote.gameDriver as { jet?: { garde?: unknown } }).jet?.garde) return;
    const panneau = await jeterJusqua(c, ['physique', 'sport'],
        p => p.locator('[data-de-de-la-garde]', { hasText: 'Écarté' }));
    await panneau.getByRole('combobox', { name: /Spécialisation/ }).selectOption({ label: 'Escalade' });
    await expect(panneau.locator('[data-garde]').getByText(/spécialisé \(Escalade\)/)).toBeVisible();
    // Relancé avec la spécialisation, jusqu'à un dé écarté qu'on peut prendre.
    const ecarte = panneau.locator('[data-de-de-la-garde]', { hasText: 'Écarté' });
    for (let i = 0; i === 0 || (i < 40 && await ecarte.count() === 0); i++) {
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    }
    await ecarte.first().click();
    await expect(panneau.getByRole('button', { name: 'Consigner cette garde' })).toBeVisible();
    await photographierLePanneau(panneau, 'jeu-crimes-garde-choisie');

    // C2 (2026-10-22) : une blessure puis une fatigue sur le Physique, et le Potentiel actuel qui baisse.
    // Dans l'autre ordre, la blessure prendrait la place de la fatigue (p. 396) : un seul point de moins.
    if (!(c.pilote.gameDriver as { jet?: { garde?: { atteintes?: unknown } } }).jet?.garde?.atteintes) return;
    const f = gmos.fenetre;
    const carte = f.locator('[data-carte-du-jeu="atteintes-crimes"]');
    const physique = carte.locator('[data-atteintes-du-potentiel="physique"]');
    await physique.getByRole('button', { name: '+ Blessure', exact: true }).click();
    await expect(physique.getByText('4', { exact: true })).toBeVisible();
    await physique.getByRole('button', { name: '+ Fatigue', exact: true }).click();
    await expect(physique.getByText('3', { exact: true })).toBeVisible();
    await expect(panneau.getByText(/− 2 \(atteintes\)/)).toBeVisible();
    await photographier(carte, 'jeu-crimes-atteintes');

    // C3 : le dépassement annoncé, puis des réussites gardées en plus contre de la fatigue.
    await panneau.locator('[data-depassement]').check();
    const depasser = panneau.locator('[data-se-depasser]');
    for (let i = 0; i === 0 || (i < 120 && await depasser.count() === 0); i++) {
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
    }
    await depasser.first().click();
    await expect(panneau.getByText(/par dépassement/).first()).toBeVisible();
    await photographierLePanneau(panneau, 'jeu-crimes-depassement');

    // La bonne nuit : l'épuisement qui se repose, la fatigue et le dépassement rendus — l'aperçu, puis Annuler.
    if ((c.pilote.gameDriver as { gestesDesHeros?: { bonneNuit?: unknown[] } }).gestesDesHeros?.bonneNuit?.length) {
        await ecrireLaFiche(c, { epuisement_mental: 1 });
        await vue(c.campagne, 'cockpit');
        await f.getByRole('button', { name: /Bonne nuit/ }).click();
        const nuit = f.locator('[data-gestes-des-heros="bonneNuit"]');
        await expect(nuit).toBeVisible();
        await expect(nuit.getByText(/Mental — épuisement 1 → 0/)).toBeVisible();
        await photographier(nuit, 'jeu-crimes-bonne-nuit');
        await nuit.getByRole('button', { name: 'Annuler', exact: true }).click();
    }

    // C5 (2026-10-22) : le dossier d'enquête — un point de Limier met la larve à portée, révélée à Léonce seul.
    if ((c.pilote.gameDriver as { enquete?: unknown }).enquete) {
        await ecrireLaFiche(c, { limier: 1, compteur_limier: 2, fouineur: 2, compteur_fouineur: 2 });
        await f.evaluate(({ campagne }) => {
            (window as unknown as Fenetre).useSessionOSStore.getState().addClue({
                campaignId: campagne, title: 'La larve de bombyx', content: 'Logée dans la gorge de la victime.', isRevealed: false,
                seuilsDEnquete: [{ style: 'limier', points: 3 }, { style: 'fouineur', points: 4 }], gainsDEnquete: [{ style: 'limier', points: 1 }],
            } as never);
        }, { campagne: c.campagne });
        await vue(c.campagne, 'library');
        // La carte de la campagne de démonstration (« Démo · Crimes »), puis la section des indices.
        await f.locator('div.flex-col.overflow-hidden.rounded-xl', { hasText: 'Démo · Crimes' })
            .getByRole('button', { name: /Modifier/ }).first().click();
        await f.getByRole('button', { name: /Indices$/ }).first().click();
        const dossier = f.locator('[data-dossier-d-enquete]');
        await expect(dossier).toBeVisible({ timeout: 15_000 });
        await dossier.getByRole('button', { name: `Un point de plus : ${c.nom}, Limier`, exact: true }).click();
        await expect(dossier.locator('[data-indices-a-portee]').getByText(/Limier 3\/3/)).toBeVisible();
        await photographier(dossier, 'jeu-crimes-dossier-d-enquete');
        await dossier.getByRole('button', { name: `Révéler à ${c.nom}`, exact: true }).click();
        await expect(dossier.locator('[data-indices-prives]')).toBeVisible();
        await photographier(dossier, 'jeu-crimes-indice-revele');
        // Les indices s'écrivent au magasin à chaque geste : fermer l'éditeur ne perd rien.
        await f.getByRole('button', { name: 'Fermer la fenêtre', exact: true }).click();
    }

    // C6 : la canne-épée contre un surineur du plateau, et les blessures infligées à sa fiche.
    if ((c.pilote.gameDriver as { jet?: { garde?: { armes?: unknown } } }).jet?.garde?.armes) {
        await f.evaluate(({ campagne }) => {
            const w = window as unknown as Fenetre, s = w.useSessionOSStore.getState();
            s.addEntity({ name: 'Le surineur', type: 'npc', role: 'hostile', status: 'alive', avatar: '', hp: 0, maxHp: 0, ac: 0, speed: 0, initiative: 0,
                description: 'Recette jetable', roleplayingNotes: '', gmSecretInfo: '', linkedMapIds: [], campaignId: campagne,
                sheetData: { physique: 3, fatigue_physique: 0, epuisement_physique: 0, blessures_physique: 0 } } as never);
            const e = w.useSessionOSStore.getState().entities.find(x => x.name === 'Le surineur')!;
            w.useCombatStore.getState().clearCombatants();
            w.useCombatStore.getState().addCombatant({ name: e.name, init: 0, isPlayer: false, sourceEntityId: e.id, faction: 'enemy', statuses: [] });
        }, { campagne: c.campagne });
        await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
        await expect(panneau).toBeVisible({ timeout: 15_000 });
        await panneau.locator('select').nth(0).selectOption('physique');
        await panneau.locator('select').nth(1).selectOption('combat');
        const prep = panneau.locator('[data-attaque-de-crimes]');
        await prep.locator('select').first().selectOption('canne-epee');
        await prep.locator('[data-cible]').selectOption({ label: 'Le surineur' });
        const touche = panneau.getByText(/^Touché :/);
        for (let i = 0; i === 0 || (i < 60 && await touche.count() === 0); i++) {
            await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        }
        await photographierLePanneau(panneau, 'jeu-crimes-attaque');
        await panneau.locator('[data-infliger]').click();
        await expect(panneau.getByText(/Le surineur : \+\d+ /).first()).toBeVisible();
        await f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().clearCombatants());
    }

    // C4, C7, C8 (2026-10-23) : la psychologie, les contacts et la fortune, la création — puis le seuil de névrose.
    const garde = (c.pilote.gameDriver as { jet?: { garde?: { psychologie?: unknown; contacts?: unknown; creation?: unknown } } }).jet?.garde;
    if (garde?.psychologie) {
        await ecrireLaFiche(c, {
            angoisse: 2, nevrose: 5, seuil_nevrose: 7, psychose: 2, base_psychose: 2, inclinaison_psychotique: 'Paranoïa',
            contacts_0_name: 'Alphonse Bertillon', contacts_0_rating: 3, contacts_0_influence: 3, contacts_0_appels: 1,
            contacts_1_name: 'La mère Lachaume', contacts_1_rating: 1, contacts_1_influence: 1, fortune: 2, fortune_piste: 4,
            psychology_emotivity: 'Oui', psychology_activity: 'Oui', psychology_reactivity: 'Secondaire',
            sexe_age: 'Homme, 34 ans', points_de_developpement: 6,
        });
        await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
        const psy = f.locator('[data-carte-du-jeu="psychologie-crimes"]');
        await expect(psy).toBeVisible({ timeout: 15_000 });
        await psy.getByRole('button', { name: 'Lancer le test psychotique', exact: true }).click();
        await expect(psy.locator('[data-issue-psychotique]')).toBeVisible();
        await photographier(psy, 'jeu-crimes-psychologie');
        if (garde.contacts) {
            const contacts = f.locator('[data-carte-du-jeu="contacts-fortune-crimes"]');
            await expect(contacts.getByText('loyauté 2/3')).toBeVisible();
            await photographier(contacts, 'jeu-crimes-contacts-et-fortune');
        }
        if (garde.creation) {
            const creation = f.locator('[data-carte-du-jeu="creation-crimes"]');
            await expect(creation.getByText('Passionné', { exact: true })).toBeVisible();
            await creation.locator('[data-amelioration]').selectOption('mental');
            await photographier(creation, 'jeu-crimes-creation');
        }
        // Le seuil de névrose sous le bandeau : la moitié ou zéro, au choix du meneur.
        if ((c.pilote.gameDriver as { franchissements?: unknown[] }).franchissements?.length) {
            await ecrireLaFiche(c, { nevrose: 7 });
            await vue(c.campagne, 'cockpit');
            const seuils = f.locator('[data-alertes-de-franchissement]');
            await expect(seuils.getByRole('button', { name: /moitié/ })).toBeVisible({ timeout: 15_000 });
            await photographier(seuils, 'jeu-crimes-seuil-de-nevrose');
            await seuils.getByRole('button', { name: 'Écarter', exact: true }).first().click();
        }
    }
}

async function scenesDeCthulhuHack(c: ContexteDeScene): Promise<void> {
    const pilote = c.pilote.gameDriver as { jet?: { fortune?: unknown;cthulhuHack?:unknown }; combat?: { horsJeu?: unknown } };
    const f = gmos.fenetre;
    if (pilote.jet?.fortune) {
        // Une Sagesse de 1 : la Sauvegarde rate presque toujours, la Fortune paraît.
        await ecrireLaFiche(c, { sagesse: 1 });
        await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
        const panneau = f.locator('[data-panneau-de-jet]').first();
        await expect(panneau).toBeVisible({ timeout: 15_000 });
        await panneau.locator('select').first().selectOption('sagesse');
        for (let i = 0; i < 20 && await panneau.locator('[data-fortune]').count() === 0; i++) {
            await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        }
        await expect(panneau.locator('[data-fortune]')).toBeVisible();
        const fenetre = await gmos.application.browserWindow(f);
        await fenetre.evaluate(w => w.setContentSize(1440, 1800));
        await photographier(panneau, 'jeu-cthulhu-hack-fortune');
        await fenetre.evaluate(w => w.setContentSize(1440, 900));
        await ecrireLaFiche(c, { sagesse: 15 });

        // La Santé mentale qui descend, lancée depuis la tablette : Folie, Choc, et la Fortune.
        await jetAuPupitre({
            id: 'capture-declin', title: `${c.nom} — Santé mentale d10`, total: 2, modifier: 0, tagSuccess: false,
            totalDisplay: '2 — d10 → d8', rolls: [{ val: 2, sides: 10 }], usure: { avant: 10, apres: 8 },
            deFiche: { joueurId: JOUEUR, characterId: c.personnage, genre: 'ressource', champ: 'mentalHealth' },
        });
        const suites = f.locator('[data-suites-du-jet]');
        await expect(suites).toBeVisible({ timeout: 15_000 });
        await photographier(panneauDuDernierJet(suites), 'jeu-cthulhu-hack-suites-du-declin');
    }
    if (pilote.combat?.horsJeu) {
        const carte = await entrerEnCombat(c, 30);
        if(pilote.jet?.cthulhuHack)await sceneDesAmeliorationsCthulhuHack(c,carte);
        else{
            await carte.getByRole('button', { name: 'Tirer les conséquences', exact: true }).click();
            await expect(carte.getByRole('button', { name: /S'il survit/ })).toBeVisible({ timeout: 15_000 });
            await photographier(carte, 'jeu-cthulhu-hack-hors-jeu');
        }
    }
}

/** Livre relu le 23/10 : pertes permanentes, Fortune MJ, armure, reprise et Pulp. */
async function sceneDesAmeliorationsCthulhuHack(c:ContexteDeScene,carte:Locator):Promise<void>{
    const f=gmos.fenetre;
    const lire=()=>f.evaluate(id=>(window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p=>p.characters).find(c=>c.id===id)!.sheetData!,c.personnage);
    let p=carte.locator('[data-suivi-cthulhu-hack]');
    const tirer=p.getByRole('button',{name:'Tirer le D10 de Hors Jeu',exact:true});await expect(tirer).toBeDisabled();
    await p.getByLabel('Le danger est écarté (confirmation du MJ)').check();
    await f.evaluate(()=>{const w=window as unknown as {hasardCH?:()=>number};w.hasardCH=Math.random;Math.random=()=>0.15;});
    try{await tirer.click();}finally{await f.evaluate(()=>{Math.random=(window as unknown as {hasardCH:()=>number}).hasardCH;});}
    const avant=await lire();await p.getByLabel('Perte Force',{exact:true}).fill('5');await p.getByLabel('Perte Sagesse',{exact:true}).fill('1');
    expect((await lire()).force).toBe(avant.force);await photographier(p,'jeu-cthulhu-hack-pertes-apercu');
    await p.getByRole('button',{name:'Confirmer les pertes permanentes',exact:true}).click();
    expect((await lire()).force).toBe(Number(avant.force)-5);
    await photographier(p,'jeu-cthulhu-hack-hors-jeu');
    await f.waitForTimeout(750);await f.reload();await attendreLHydratation(gmos);await ouvrirLeModule(gmos,'Combat-OS');
    p=f.locator('[data-suivi-cthulhu-hack]').first();await expect(p.getByText('Confirmer les pertes permanentes',{exact:true})).toHaveCount(0);
    await p.getByLabel('Le danger est écarté (confirmation du MJ)').check();await p.getByRole('button',{name:'Danger écarté : récupérer 1D4 PV',exact:true}).click();
    await ecrireLaFiche(c,{materiel_1_nom:'Gilet renforcé',materiel_1:'d8',materiel_1_pa:3,fortune:2});await ecrireLaFiche(c,{materiel_1:'d6'});expect((await lire()).materiel_1_pa).toBe(2);
    await ecrireLaFiche(c,{fortune:0});
    await jetAuPupitre({id:'ch-armure-usee',title:'Gilet renforcé — usure',total:1,modifier:0,totalDisplay:'1 — d8 → d6',rolls:[{val:1,sides:8}],usure:{avant:8,apres:6},deFiche:{joueurId:JOUEUR,characterId:c.personnage,genre:'ressource',champ:'materiel_1'}});
    await f.locator('[data-suites-du-jet]').getByRole('button',{name:'Réussir (+2)',exact:true}).click();
    expect((await lire()).materiel_1_pa).toBe(3);expect((await lire()).materiel_1).toBe('d8');
    await ecrireLaFiche(c,{materiel_1:'d6'});expect((await lire()).materiel_1_pa).toBe(2);
    await vue(c.campagne,'players',{joueur:JOUEUR,personnage:c.personnage});p=f.locator('[data-suivi-cthulhu-hack]').first();
    await p.getByText('Armures — protection déclarée',{exact:true}).click();await photographier(p,'jeu-cthulhu-hack-armure');
    await p.getByText('Fortune — défausse du MJ',{exact:true}).click();await p.getByLabel('Effet de Fortune MJ').selectOption('innocent');await p.getByRole('button',{name:'Défausser et appliquer',exact:true}).click();expect((await lire()).fortune).toBe(1);
    await p.getByLabel('Variante Pulp (livre p. 50)').check();
    const pulp=await entrerEnCombat(c,30);await f.evaluate(id=>(window as unknown as Fenetre).useSessionOSStore.getState().handleApplyImpact(id,'pc',{value:1}),c.personnage);
    const suivi=(await lire())._gmos_cthulhu_hack as {consequences:{cycle:number;malus:number}[];cycle:number};expect(suivi.consequences.filter(v=>v.cycle===suivi.cycle).map(v=>v.malus)).toEqual([0,1]);
    expect((await lire()).hp).toBe(0);await photographier(pulp.locator('[data-suivi-cthulhu-hack]'),'jeu-cthulhu-hack-pulp');
    const mentale=(await lire()).mentalHealth;await ecrireLaFiche(c,{fortune:2});await vue(c.campagne,'players',{joueur:JOUEUR,personnage:c.personnage});p=f.locator('[data-suivi-cthulhu-hack]').first();
    await p.getByText('Fortune — défausse du MJ',{exact:true}).click();await p.getByLabel('Effet de Fortune MJ').selectOption('choc');
    await f.evaluate(()=>{const w=window as unknown as {hasardCH?:()=>number};w.hasardCH=Math.random;Math.random=()=>0.2;});
    try{await p.getByRole('button',{name:'Défausser et appliquer',exact:true}).click();}finally{await f.evaluate(()=>{Math.random=(window as unknown as {hasardCH:()=>number}).hasardCH;});}
    expect((await lire()).mentalHealth).toBe(mentale);expect((await lire()).fortune).toBe(0);await expect(p.getByText('Confus',{exact:true})).toBeVisible();
    await p.getByText('Temps de jeu et effets',{exact:true}).click();await p.getByRole('button',{name:'Avancer de 1 moment(s)',exact:true}).click();await expect(p.getByText('1 Moment(s) restant(s).',{exact:true})).toBeVisible();
    await f.waitForTimeout(750);await f.reload();await attendreLHydratation(gmos);await vue(c.campagne,'players',{joueur:JOUEUR,personnage:c.personnage});p=f.locator('[data-suivi-cthulhu-hack]').first();await expect(p.getByText('1 Moment(s) restant(s).',{exact:true})).toBeVisible();await photographier(p,'jeu-cthulhu-hack-durees');
    await f.evaluate(({campagne,personnage})=>{const s=(window as unknown as Fenetre).useSessionOSStore;s.setState(etat=>({sessions:[{...etat.sessions[0],id:'ch-seance',campaignId:campagne,status:'active',sessionEntityIds:[personnage],publicSummary:''}]}));},{campagne:c.campagne,personnage:c.personnage});
    const nav=await chromium.launch({channel:'msedge',args:['--mute-audio']});
    try{
        const ctx=await nav.newContext({viewport:{width:360,height:1100},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
        await ctx.addInitScript(()=>localStorage.setItem('gmos-tablet-uuid','cthulhu-hack-recette'));
        await ctx.route('**/*',route=>{const u=new URL(route.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?route.continue():route.abort();});
        const t=await ctx.newPage();await t.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
        await t.getByRole('button',{name:new RegExp(c.nom)}).click();await expect(t.getByText('Connecté',{exact:true})).toBeVisible();await t.getByTitle('Fiche Personnage',{exact:true}).click();await ongletDeLaFiche(t,'Lancer un test');
        const lecture=t.locator('[data-suivi-cthulhu-hack]');await expect(lecture).toBeVisible();await expect(lecture.getByRole('button')).toHaveCount(0);
        for(const largeur of [360,768,1180]){await t.setViewportSize({width:largeur,height:1100});expect(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await photographier(lecture,`jeu-cthulhu-hack-tablette-${largeur}`);}
    }finally{await nav.close();}
}

/**
 * Le panneau de jet du PJ, ses composantes retenues, relancé jusqu'à ce que `voulu`
 * paraisse — un 1 sur un dé de Stress, un D10 à une seule réussite. Le hasard du
 * jet est celui du jeu : on relance, on ne le truque pas.
 */
async function jeterJusqua(c: ContexteDeScene, composantes: string[], voulu: (panneau: Locator) => Locator, essais = 40): Promise<Locator> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    for (const [i, champ] of composantes.entries()) await panneau.locator('select').nth(i).selectOption(champ);
    const cible = voulu(panneau);
    for (let i = 0; i < essais && await cible.count() === 0; i++) {
        // A1 : un résultat avec Panique ne s'abandonne pas pour relancer.
        const lancer = panneau.getByRole('button', { name: 'Lancer', exact: true });
        if (await lancer.isDisabled()) {
            const panique = panneau.getByRole('button', { name: 'Test de Panique', exact: true });
            if (await panique.count()) await panique.click();
        }
        await lancer.click();
    }
    await expect(cible.first()).toBeVisible();
    return panneau;
}

/** Le panneau photographié en entier : on agrandit la fenêtre le temps de la prise. */
async function photographierLePanneau(panneau: Locator, nom: string): Promise<void> {
    const fenetre = await gmos.application.browserWindow(gmos.fenetre);
    // Le panneau porte aussi les cartes du jeu (Nephilim, 2026-10-23) : la fenêtre suit sa hauteur, sinon la capture déborde dans le noir.
    const hauteur = Math.min(4000, Math.max(1800, Math.ceil((await panneau.boundingBox())?.height ?? 0) + 600));
    await fenetre.evaluate((w, h) => w.setContentSize(1440, h), hauteur);
    await photographier(panneau, nom);
    await fenetre.evaluate(w => w.setContentSize(1440, 900));
}

/**
 * **Blade Runner 2.0.0** (2026-10-24) : le soutien et le souvenir clé au panneau,
 * le suivi d'une blessure mortelle, la relance d'une réussite au pupitre, l'échange
 * de cartes d'initiative.
 */
async function scenesDuPiloteFiniBR(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    const panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau).toBeVisible({ timeout: 15_000 });
    await panneau.locator('select').nth(0).selectOption('vigueur');
    await panneau.locator('select').nth(1).selectOption('corpsACorps');
    await panneau.getByLabel('Soutien', { exact: true }).selectOption('B');
    await panneau.locator('[data-souvenir-cle]').check();
    await photographierLePanneau(panneau, 'jeu-blade-runner-soutien');

    // Une plaie au ventre, mortelle : la sauvegarde contre la mort et la stabilisation.
    await ecrireLaFiche(c, { _gmos_blade_runner: { blessures: [{
        id: 'capture-plaie', titre: 'Plaie au ventre', table: 'Perforant', de: 5, mortelle: true, limite: 'quart', guerison: 'semaine',
        etat: 'menace', effet: 'Les jets de MOBILITÉ rouvrent la plaie.',
    }] } });
    const carte = await entrerEnCombat(c);
    const suivi = carte.locator('[data-suivi-blade-runner]');
    await expect(suivi.getByRole('button', { name: 'Sauvegarde contre la mort (Endurance)' })).toBeVisible({ timeout: 15_000 });
    await photographier(suivi, 'jeu-blade-runner-blessures');
    await ecrireLaFiche(c, { _gmos_blade_runner: { blessures: [] }, blessuresCritiques: '' });

    // Le pupitre relance aussi le D12 à une seule réussite.
    await jetAuPupitre({ id: 'capture-br-pupitre', title: 'Armes à feu', total: 1, modifier: 0, successes: 1, tagSuccess: true,
        totalDisplay: '1 Succès', rolls: [{ val: 8, sides: 12, source: 'base' }, { val: 3, sides: 10, source: 'base' }] });
    const relance = f.locator('[data-relancer-aussi-au-pupitre]');
    await expect(relance).toBeVisible({ timeout: 15_000 });
    await relance.locator('input[type="checkbox"]').first().check();
    await photographier(panneauDuDernierJet(relance), 'jeu-blade-runner-pupitre');

    // Deux combattants, les cartes tirées : l'échange d'initiative.
    await f.evaluate(({ id, nom }) => {
        const combat = (window as unknown as Fenetre).useCombatStore.getState();
        combat.clearCombatants();
        combat.addCombatant({ name: nom, init: 3, isPlayer: true, faction: 'player', statuses: [], sourcePlayerId: id });
        combat.addCombatant({ name: 'Al Jarry', init: 7, isPlayer: false, faction: 'enemy', statuses: [] } as never);
    }, { id: c.personnage, nom: c.nom });
    await ouvrirLeModule(gmos, 'Combat-OS');
    const echange = f.locator('[data-echange-d-initiative]');
    await expect(echange).toBeVisible({ timeout: 15_000 });
    await echange.getByLabel('Échanger la carte avec').selectOption({ label: 'Al Jarry (7)' });
    await photographier(echange.locator('xpath=..'), 'jeu-blade-runner-echange');
}

/**
 * **La colonie d'Alien** (§ 326, 06/12/2026) : les cinq étapes de la fondation, puis une fin de Cycle
 * jusqu'aux tests d'officier. La réserve de Dana se lit sur sa fiche (Empathie + COMMANDEMENT).
 */
async function sceneDeLaColonie(f: Page): Promise<void> {
    await f.locator('article').filter({ has: f.getByRole('heading', { name: 'La colonie', exact: true }) }).getByRole('button', { name: 'Ouvrir le pupitre', exact: true }).click();
    const pupitre = f.locator('.gmos-colonie');
    await expect(pupitre).toBeVisible();
    await pupitre.getByRole('button', { name: 'Fonder une colonie', exact: true }).click();
    const nom = pupitre.getByRole('form', { name: 'Nom et planète' });
    await nom.getByLabel('Nom de la colonie').fill('Tessera-4');
    await nom.getByLabel('Planète').fill('LV-1113');
    await nom.getByRole('textbox', { name: 'Région', exact: true }).fill('Plaines de basalte');
    await nom.getByLabel('Potentiel de la région').fill('2');
    await nom.getByRole('button', { name: 'Suivant : mission et sponsors' }).click();
    await pupitre.getByRole('combobox', { name: 'Mission principale' }).selectOption('mines-et-raffinage');
    await pupitre.getByRole('form', { name: 'Sponsors' }).getByRole('textbox').fill('Weyland-Yutani, Seegson');
    await pupitre.getByRole('button', { name: 'Noter', exact: true }).click();
    await pupitre.getByRole('button', { name: '3 Attributs', exact: true }).click();
    await pupitre.getByRole('button', { name: 'Tirer les D3', exact: true }).click();
    await expect(pupitre.getByText(/^Total \d+ — /)).toBeVisible();
    await photographier(pupitre, 'jeu-alien-colonie-fonder');
    await pupitre.getByRole('button', { name: 'Suivant : initiatives de départ', exact: true }).click();
    await pupitre.getByLabel(/Faible imposition/).check();
    await pupitre.getByRole('button', { name: '5 Équipe', exact: true }).click();
    await pupitre.getByRole('combobox', { name: 'Titulaire : Superviseur colonial' }).selectOption({ label: 'Dana Okoro (PJ)' });
    await pupitre.getByRole('combobox', { name: 'Titulaire : Marshal civil' }).selectOption('__pnj');
    await pupitre.getByLabel('Nom du PNJ : Marshal civil').fill('Reyes');
    await pupitre.getByLabel('Nom du PNJ : Marshal civil').blur();
    await pupitre.getByRole('button', { name: 'Fonder la colonie', exact: true }).click();
    await expect(pupitre.getByRole('heading', { name: 'La colonie — Tessera-4' })).toBeVisible();
    await pupitre.getByRole('button', { name: 'Commencer la fin du Cycle 1', exact: true }).click();
    await pupitre.getByRole('button', { name: /^Tirer 1 D66/ }).click();
    await pupitre.getByRole('button', { name: 'Confirmer la phase 1', exact: true }).click();
    const superviseur = pupitre.getByRole('form', { name: 'Test : Superviseur colonial' });
    await expect(pupitre.getByText(/^Lu sur la fiche : Empathie \d+ \+ COMMANDEMENT \d+$/)).toBeVisible();
    await superviseur.getByRole('button', { name: 'Lancer', exact: true }).click();
    const marshal = pupitre.getByRole('form', { name: 'Test : Marshal civil' });
    await marshal.getByLabel(/^Réserve/).fill('5');
    await marshal.getByRole('button', { name: 'Lancer', exact: true }).click();
    await expect(pupitre.getByRole('button', { name: 'Confirmer la phase 2', exact: true })).toBeVisible();
    await photographier(pupitre, 'jeu-alien-colonie-cycle');
}

/** Alien : le test de Panique qu'un 1 de Stress déclenche, et un jet forcé. */
async function scenesDAlien(c: ContexteDeScene): Promise<void> {
    const jet = (c.pilote.gameDriver as { jet?: { alien?: { combat?: unknown }; forcer?: unknown; panique?: { suites?: unknown } } }).jet;
    const composantes = ['force', 'combat_rapproche', 'niveau_de_stress'];
    // En tête : l'éditeur du pilote ne s'ouvre plus une fois qu'une scène a ouvert la séance.
    if (jet?.alien) await sceneDuCatalogueAlien(c);
    if (jet?.alien) await sceneDuBestiaireAlien(c);
    if (jet?.panique) {
        const panneau = await jeterJusqua(c, composantes, p => p.getByRole('button', { name: 'Test de Panique', exact: true }));
        await panneau.getByRole('button', { name: 'Test de Panique', exact: true }).click();
        await expect(panneau.locator('[data-test-de-panique]')).toBeVisible({ timeout: 15_000 });
        await gmos.fenetre.waitForTimeout(1_000);
        await photographierLePanneau(panneau, 'jeu-alien-panique');
    }
    if (jet?.forcer) {
        // Un jet sans Panique, qu'on force : les dés relancés se cerclent, le Stress monte.
        const panneau = await jeterJusqua(c, composantes, p => p.locator('button:enabled', { hasText: /^Forcer le jet/ }));
        await panneau.locator('button:enabled', { hasText: /^Forcer le jet/ }).click();
        await expect(panneau.getByText(/Jet forcé/).first()).toBeVisible();
        await photographierLePanneau(panneau, 'jeu-alien-force');
        const panique = panneau.getByRole('button', { name: 'Test de Panique', exact: true });
        if (await panique.isVisible()) await panique.click();
    }
    if (jet?.panique?.suites) {
        await scenesDePaniqueAlien(c);
        await sceneDePaniqueAlienTablette(c);
    }
    if (jet?.alien) await sceneDesJetsAlien(c);
    if (jet?.alien?.combat) await sceneDuCombatAlien(c);
    if (jet?.alien?.combat) await sceneDuSynthetiqueAlien(c);
    if ((jet?.alien?.combat as {survie?:unknown}|undefined)?.survie) await sceneDeSurvieAlien(c);
    if ((jet?.alien?.combat as {actions?:boolean}|undefined)?.actions) await sceneDesActionsXenoAlien(c);
    if ((jet?.alien?.combat as {progression?:unknown}|undefined)?.progression) await sceneDeProgressionAlien(c);
}

/**
 * **Le bestiaire du pilote** (§ 210, étapes B et C, 05/11/2026) : le bestiaire part vide ;
 * « Remplir depuis le corpus » lit le tableau de profil de la fiche relue de Colonial Marines,
 * l'aperçu se photographie, on verse ; trois colonnes sont reliées aux champs de la fiche, et le
 * Biodrone se déplie dans la section.
 */
async function sceneDuBestiaireAlien(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    const fenetre = await gmos.application.browserWindow(f);
    await f.evaluate(campagne => {
        const s = (window as unknown as Fenetre).useSessionOSStore.getState();
        const id = s.campaigns.find(x => x.id === campagne)!.system;
        s.updateGameDriver(id, { bestiaire: { colonnes: [], creatures: [] } } as never);
        s.setEditingDriverId(id);
    }, c.campagne);
    await vue(c.campagne, 'driver-editor');
    await f.getByRole('button', { name: /créature\(s\) au bestiaire/ }).first().click();
    await fenetre.evaluate(w => w.setContentSize(1440, 1900));
    const section = f.locator('div.space-y-12', { has: f.getByRole('heading', { name: /Bestiaire/ }) }).first();

    // 1. L'aperçu : rien n'est versé avant « Verser au bestiaire ».
    await section.getByRole('button', { name: /Remplir depuis le corpus/ }).click();
    const apercu = f.getByRole('dialog', { name: 'Remplir le bestiaire' });
    await expect(apercu.getByRole('status')).toBeVisible({ timeout: 30_000 });
    // Le seul supplément Colonial Marines : depuis que le bestiaire du livre de base est transcrit
    // (registre § 210), « tous les livres » versait 71 créatures et la scène attendait les 3 du
    // supplément (§ 1 bis du 06/12).
    const livres = apercu.locator('label', { has: f.locator('input[type="checkbox"]') });
    for (const livre of await livres.all()) {
        const caseALivre = livre.locator('input[type="checkbox"]');
        if (!/Colonial Marines/i.test(await livre.innerText()) && await caseALivre.isChecked()) await caseALivre.uncheck();
    }
    await expect(apercu.getByRole('status')).toContainText('3 créature(s) à ajouter');
    await expect(apercu.getByText(/Goreburster XX121AB : 5 attaques/)).toBeVisible();
    await photographier(apercu.locator('[data-cadre-de-surcouche]'), 'jeu-alien-bestiaire-remplir');
    await apercu.getByRole('button', { name: /Verser au bestiaire/ }).click();
    await expect(apercu).toHaveCount(0);

    // 2. Les colonnes reliées aux champs de la fiche, puis le Biodrone déplié.
    for (const [libelle, champ] of [['Santé', 'sante'], ['Mobilité', 'mobilite'], ['Observation', 'observation']]) {
        await section.getByLabel(`Champ rempli par la colonne ${libelle}`, { exact: true }).selectOption(champ);
    }
    // Étape E : les rôles du profil xénomorphe sont proposés d'après le libellé.
    await expect(section.getByLabel('Rôle de la colonne Vitesse', { exact: true })).toHaveValue('vitesse');
    await expect(section.getByLabel("Rôle de la colonne Éclaboussure d'acide", { exact: true })).toHaveValue('acide');
    await section.getByText('Biodrone XX121B', { exact: true }).click();
    // La table du Drone (livre de base p. 309) : « Attaques de Rôdeur, d'Éclaireur et de Drone ».
    await section.getByLabel("Jeu de la table d'attaques", { exact: true }).fill('Alien');
    await section.getByLabel("Table d'attaques", { exact: true }).fill('attaques_xenomorphe_rodeur');
    // Les libellés sont ceux de la fiche du pilote : « Ag_Mobilité » dans le gabarit de David.
    await expect(section.locator('[data-sur-le-plateau]')).toContainText(/Santé 6 · \S*Mobilité 8 · \S*Observation 10/);
    await photographier(section, 'jeu-alien-bestiaire-section');

    // 3. Étape D : l'onglet « Livre » de l'atelier des adversaires, puis deux Biodrones au combat.
    await ouvrirLeModule(gmos, 'Combat-OS');
    await f.getByRole('button', { name: /Fabriquer des adversaires/i }).first().click();
    const atelier = f.locator('[data-atelier-des-adversaires]');
    await atelier.getByRole('button', { name: /^Livre/ }).click();
    const carte = atelier.locator('[data-creature-du-livre="biodrone-xx121b"]');
    await expect(carte).toContainText('Colonial Marines Operations Manual · p. 176');
    await photographier(atelier, 'jeu-alien-bestiaire-atelier');
    await carte.getByRole('button', { name: 'Au combat (2)' }).click();
    await expect.poll(() => f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().combatants
        .filter(x => x.origineDuLivre?.creatureId === 'biodrone-xx121b').map(x => [x.name, x.sheetData?.sante]))).toEqual([
        ['Biodrone XX121B 1', 6], ['Biodrone XX121B 2', 6],
    ]);
    // Étape E : posés déclarés xénomorphes, le profil tiré des rôles (Vitesse 2 → deux cartes).
    const profil = await f.evaluate(() => {
        const c = (window as unknown as Fenetre).useCombatStore.getState().combatants.find(x => x.name === 'Biodrone XX121B 1');
        const x = (c?.sheetData?.['_gmos_combat_alien'] as { xenomorphe?: Record<string, unknown> } | undefined)?.xenomorphe;
        return x && [x.vitesse, x.maximum, x.protection, x.acide, x.xx121, x.table];
    });
    expect(profil).toEqual([2, 6, 8, 8, true, 'attaques_xenomorphe_rodeur']);
    // Le Goreburster tire ses propres attaques D6, celles du livre (p. 178).
    await f.getByRole('button', { name: /Fabriquer des adversaires/i }).first().click();
    await atelier.getByRole('button', { name: /^Livre/ }).click();
    await atelier.locator('[data-creature-du-livre="goreburster-xx121ab"]').getByRole('button', { name: 'Au combat (2)' }).click();
    const lignes = await f.evaluate(() => {
        const c = (window as unknown as Fenetre).useCombatStore.getState().combatants.find(x => x.name === 'Goreburster XX121AB 1');
        const x = (c?.sheetData?.['_gmos_combat_alien'] as { xenomorphe?: { lignes?: { nom: string }[] } } | undefined)?.xenomorphe;
        return x?.lignes?.map(l => l.nom);
    });
    expect(lignes).toEqual(['Impact', 'Horrible sifflement', 'Attaque à la tête', 'Suffocation', 'Éviscération']);
}

/**
 * **Le catalogue d'équipement** (§ 203, 02/11/2026) : le remplir depuis les
 * fiches relues, la section de l'éditeur, « Prendre dans le catalogue » sur la
 * fiche, et l'équipement porté rappelé au jet. Le catalogue part vide, pour que
 * l'aperçu montre ce que les livres apportent.
 */
async function sceneDuCatalogueAlien(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    const fenetre = await gmos.application.browserWindow(f);
    await f.evaluate(campagne => {
        const s = (window as unknown as Fenetre).useSessionOSStore.getState();
        const id = s.campaigns.find(x => x.id === campagne)!.system;
        s.updateGameDriver(id, { catalogue: { colonnes: {}, objets: [] } });
        s.setEditingDriverId(id);
    }, c.campagne);
    await vue(c.campagne, 'driver-editor');
    // Le bouton de la liste des sections s'appelle « 06. Équipement … objet(s) au catalogue ».
    await f.getByRole('button', { name: /objet\(s\) au catalogue/ }).first().click();
    await fenetre.evaluate(w => w.setContentSize(1440, 1700));

    // 1. L'aperçu : rien n'est versé avant « Verser au catalogue ».
    await f.getByRole('button', { name: /Remplir depuis le corpus/ }).click();
    const apercu = f.getByRole('dialog', { name: 'Remplir depuis le corpus' });
    await expect(apercu.getByRole('status')).toContainText(/[1-9]\d* objet\(s\) à ajouter/, { timeout: 30_000 });
    await photographier(apercu.locator('[data-cadre-de-surcouche]'), 'jeu-alien-catalogue-remplir');
    await apercu.getByRole('button', { name: /Verser au catalogue/ }).click();
    await expect(apercu).toHaveCount(0);

    // 2. La section, filtrée sur le M41A, l'objet déplié.
    const section = f.locator('div.space-y-12', { has: f.getByRole('heading', { name: /Équipement/ }) }).first();
    await section.getByLabel('Chercher un objet').fill('M41A');
    await section.getByText('Fusil à impulsion Armat M41A', { exact: true }).click();
    await photographier(section, 'jeu-alien-catalogue-section');

    // 3. Sur la fiche : le M41A pris dans le catalogue, puis les Jumelles au Sac à dos.
    await ecrireLaFiche(c, { esprit: 4, observation: 1, niveau_de_stress: 1 });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage }, 'Formulaire');
    await f.getByRole('button', { name: /Prendre dans le catalogue/ }).click();
    let prendre = f.getByRole('dialog', { name: 'Prendre dans le catalogue' });
    await prendre.getByRole('tab', { name: 'Fusils', exact: true }).click();
    await prendre.getByRole('option', { name: /Fusil à impulsion Armat M41A/ }).first().click();
    await expect(prendre.getByRole('complementary', { name: 'Ce qui sera écrit sur la fiche' })).toBeVisible();
    await photographier(prendre.locator('[data-cadre-de-surcouche]'), 'jeu-alien-catalogue-fiche');
    await prendre.getByRole('button', { name: /Ajouter à la fiche/ }).click();
    await f.getByRole('button', { name: /Prendre dans le catalogue/ }).click();
    prendre = f.getByRole('dialog', { name: 'Prendre dans le catalogue' });
    await prendre.getByRole('tab', { name: /Matériel/ }).click();
    await prendre.getByLabel('Chercher dans le catalogue').fill('Jumelles');
    await prendre.getByRole('option', { name: /Jumelles/ }).first().click();
    await prendre.getByRole('button', { name: /Ajouter à la fiche/ }).click();

    // 4. Au jet d'Observation : les Jumelles rappelées, cochées par le meneur.
    await ongletDeLaFiche(f, 'Lancer un test');
    const panneau = f.locator('[data-panneau-de-jet]').first();
    for (const [i, champ] of ['esprit', 'observation', 'niveau_de_stress'].entries()) await panneau.locator('select').nth(i).selectOption(champ);
    const porte = panneau.getByRole('region', { name: 'Équipement porté' });
    await expect(porte).toBeVisible();
    await porte.getByRole('checkbox', { name: /Jumelles/ }).check();
    await expect(panneau.getByText(/équipement \+2 \(Jumelles\)/).first()).toBeVisible();
    await photographier(porte, 'jeu-alien-equipement-porte');
    await photographierLePanneau(panneau, 'jeu-alien-equipement-porte-jet');
    await fenetre.evaluate(w => w.setContentSize(1440, 900));
}

/** A6 : plusieurs cartes, une Santé, critique particulier et vraie aspersion sur le PJ. */
async function sceneDesActionsXenoAlien(c:ContexteDeScene):Promise<void>{
    const f=gmos.fenetre;
    await ecrireLaFiche(c,{androide:false,force:4,endurance:2,sante:4,niveau_de_stress:0,dehydrate:false,affame:false,gele:false,epuise:false,'field-1786783170092':0,
        _gmos_combat_alien:{version:1,temps:{round:0,tour:0,quart:0,jour:0},critiques:[],blessureTraitee:[],blessures:[],mort:false,armes:{}}});
    await entrerEnCombat(c);
    const ids=await f.evaluate(({campagne})=>{
        const w=window as unknown as Fenetre,s=w.useSessionOSStore.getState(),p=w.useCombatStore.getState();
        s.addEntity({name:'Spécimen XX121',type:'monster',role:'hostile',status:'alive',avatar:'',hp:6,maxHp:6,ac:0,speed:0,initiative:0,description:'Recette jetable',roleplayingNotes:'',gmSecretInfo:'',linkedMapIds:[],campaignId:campagne,sheetData:{sante:6,force:6,'field-1786783170092':0}});
        const e=w.useSessionOSStore.getState().entities.find(e=>e.name==='Spécimen XX121')!;
        p.addCombatant({name:e.name,init:0,isPlayer:false,sourceEntityId:e.id,faction:'enemy',statuses:[]});
        return {creature:w.useCombatStore.getState().combatants.find(c=>c.sourceEntityId===e.id)!.id,entity:e.id,marine:w.useCombatStore.getState().combatants.find(c=>c.isPlayer)!.id};
    },{campagne:c.campagne});
    const creature=f.locator(`[data-combattant="${ids.creature}"]`),marine=f.locator(`[data-combattant="${ids.marine}"]`);
    await creature.getByRole('button',{name:'Déclarer cette créature xénomorphe',exact:true}).click();
    const x=creature.locator('[data-xenomorphe-alien]');await x.locator('summary').first().click();
    await x.getByLabel('Vitesse',{exact:true}).fill('2');await x.getByLabel('Espèce XX121 avec sang acide').check();await x.getByLabel('Éclaboussure d’acide de l’espèce').fill('8');
    await f.evaluate(()=>{(window as unknown as Fenetre).useCombatStore.getState().rollAutoInitiative({cards:10,sortOrder:'asc'});});
    const cartes=await f.evaluate(()=>{const s=(window as unknown as Fenetre).useCombatStore.getState();return s.combatants.flatMap(c=>c.alien?.cartes??[]);});
    expect(cartes).toHaveLength(3);expect(new Set(cartes).size).toBe(3);
    const actions=marine.locator('[data-actions-alien]');await actions.locator('summary').click();
    await actions.getByRole('button',{name:'Bloquer — rapide hors tour',exact:true}).click();await actions.getByRole('button',{name:'Payer une lente',exact:true}).click();
    await expect(actions.getByText(/1 lente, 1 rapide/)).toBeVisible();await photographier(actions,'jeu-alien-a6-actions');
    const hasard=async(n:number,action:()=>Promise<void>)=>{await f.evaluate(n=>{const w=window as unknown as {hasardAlien?:()=>number};w.hasardAlien=Math.random;Math.random=()=>n;},n);try{await action();}finally{await f.evaluate(()=>{Math.random=(window as unknown as {hasardAlien:()=>number}).hasardAlien;});}};
    const sante=creature.locator('[data-sante-alien]');await sante.getByLabel('Dégâts entrants').fill('6');await sante.getByLabel('Dégâts d’une attaque (armure applicable)').uncheck();
    await sante.getByRole('button',{name:'Préparer ce coup',exact:true}).click();await sante.getByRole('button',{name:'Lancer la Protection',exact:true}).click();await sante.getByRole('button',{name:'Appliquer les dégâts restants',exact:true}).click();
    await hasard(0.2,async()=>{await x.getByRole('button',{name:'Résoudre le critique xénomorphe D6',exact:true}).click();await expect(x.getByText(/2 — Blessé/)).toBeVisible();});
    expect(await f.evaluate(id=>{const s=(window as unknown as Fenetre).useCombatStore.getState();return s.combatants.find(c=>c.id===id)!.alien?.cartes.length;},ids.creature)).toBe(1);
    await x.getByLabel('Dana Okoro au Contact',{exact:true}).check();await x.getByRole('button',{name:'Confirmer les victimes de cette aspersion',exact:true}).click();
    await hasard(0.4,()=>x.getByRole('button',{name:'Tirer une attaque spéciale D6',exact:true}).click());await expect(x.locator('[data-attaque-speciale-alien]')).toBeVisible();
    await photographier(x,'jeu-alien-a6-xenomorphe');
    const acide=marine.locator('[data-acide-alien]');await hasard(0.99,()=>acide.getByRole('button',{name:'Résoudre l’attaque d’acide 1 de ce Round',exact:true}).click());
    await expect(acide.getByRole('button',{name:'Résoudre l’attaque d’acide 1 de ce Round',exact:true})).toBeDisabled();
    await hasard(0.99,()=>acide.getByRole('button',{name:'Trépas acide — Endurance sans Stress',exact:true}).click());await photographier(acide,'jeu-alien-a6-acide');
    await f.waitForTimeout(750);await f.reload();await attendreLHydratation(gmos);await ouvrirLeModule(gmos,'Combat-OS');
    expect(await f.evaluate(id=>{const s=(window as unknown as Fenetre).useSessionOSStore.getState();return s.entities.find(e=>e.id===id)!.hp;},ids.entity)).toBe(1);
}

/** A7 : remise privée, plafonds, reçus de gains/achats et lecture du Hub à trois tailles. */
async function sceneDeProgressionAlien(c:ContexteDeScene):Promise<void>{
    const f=gmos.fenetre;
    await f.evaluate(()=>{(window as unknown as Fenetre).useCombatStore.getState().clearCombatants();});
    await ecrireLaFiche(c,{sante:4,niveau_de_stress:4,points_de_recit:2,objet_fetiche:'Photo de famille',comtech:1,'field-1786782929062':10,
        _gmos_progression_alien:{version:1,mode:'cinema',scenario:'Dernier départ',acte:1,seance:'Alien-recette-1',objectifs:{},remis:{},finsActe:[],bilans:[],fetiches:[],achats:[],essaisTalents:[]}});
    await vue(c.campagne,'players',{joueur:JOUEUR,personnage:c.personnage});let p=f.locator('[data-progression-alien]').first();await p.locator('summary').first().click();
    const secret='Sauver les prélèvements avant l’évacuation.';
    await p.getByLabel('Objectif secret de cet acte (MJ uniquement)',{exact:true}).fill(secret);await p.getByRole('button',{name:'Remettre au seul personnage',exact:true}).click();
    await p.getByLabel('Maman confirme risques ou sacrifices pour cet objectif').check();await p.getByRole('button',{name:'Valider la fin d’acte',exact:true}).click();await expect(p.getByRole('button',{name:'Valider la fin d’acte',exact:true})).toBeDisabled();
    await p.getByRole('button',{name:'Utiliser le fétiche — Stress −1',exact:true}).click();await expect(p.getByRole('button',{name:'Utiliser le fétiche — Stress −1',exact:true})).toBeDisabled();await photographier(p.locator('[data-objectifs-alien]'),'jeu-alien-a7-objectifs');
    const lire=()=>f.evaluate(id=>(window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p=>p.characters).find(c=>c.id===id)!.sheetData!,c.personnage);
    expect((await lire()).points_de_recit).toBe(3);expect((await lire()).niveau_de_stress).toBe(3);
    await p.getByLabel('Mode de jeu',{exact:true}).selectOption('campagne');
    await p.getByLabel('Présence à la séance',{exact:true}).check();await p.getByLabel('Test de Panique effectué',{exact:true}).check();await p.getByRole('button',{name:'Attribuer les PX de la séance',exact:true}).click();expect((await lire())['field-1786782929062']).toBe(12);
    await photographier(p.locator('[data-px-alien]'),'jeu-alien-a7-px');
    await f.evaluate(id=>{const s=(window as unknown as Fenetre).useSessionOSStore;s.setState(etat=>({sessions:etat.sessions.map(x=>x.campaignId===id?{...x,status:'done' as const}:x)}));},c.campagne);
    await p.locator('[data-apprentissage-alien] summary').click();await p.getByLabel('Entre deux séances, hors séance active').check();await p.getByLabel('Compétence à améliorer').selectOption('comtech');
    await p.getByRole('button',{name:'Préparer un nouvel apprentissage',exact:true}).click();await p.getByRole('button',{name:'Valider cet apprentissage',exact:true}).click();expect((await lire()).comtech).toBe(2);expect((await lire())['field-1786782929062']).toBe(7);await expect(p.getByRole('button',{name:'Valider cet apprentissage',exact:true})).toBeDisabled();
    await photographier(p.locator('[data-apprentissage-alien]'),'jeu-alien-a7-apprentissage');
    await f.waitForTimeout(750);await f.reload();await attendreLHydratation(gmos);await vue(c.campagne,'players',{joueur:JOUEUR,personnage:c.personnage});p=f.locator('[data-progression-alien]').first();await p.locator('summary').first().click();await expect(p.getByRole('button',{name:'Attribuer les PX de la séance',exact:true})).toBeDisabled();
    await expect(p.getByLabel('Présence à la séance',{exact:true})).toBeChecked();await expect(p.getByLabel('Présence à la séance',{exact:true})).toBeDisabled();
    // Le Hub veille hors séance : l'achat est terminé entre les deux, puis la suivante s'ouvre.
    await f.evaluate(campagne=>{const s=(window as unknown as Fenetre).useSessionOSStore;
        s.setState(etat=>{const precedente=etat.sessions.find(x=>x.campaignId===campagne)!;const id='alien-a7-seance-suivante';return {
            sessions:[...etat.sessions,{...precedente,id,status:'active' as const}],
            campaigns:etat.campaigns.map(c=>c.id===campagne?{...c,activeSessionId:id}:c),
        };});
    },c.campagne);
    const nav=await chromium.launch({channel:'msedge',args:['--mute-audio']});
    try{
        const ctx=await nav.newContext({viewport:{width:360,height:1200},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',storageState:stockageTabletteAlien});
        await ctx.route('**/*',route=>{const u=new URL(route.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?route.continue():route.abort();});
        const t=await ctx.newPage(),charges:string[]=[];t.on('websocket',ws=>ws.on('framereceived',evt=>charges.push(String(evt.payload))));
        await t.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);await expect(t.getByText('Connecté',{exact:true})).toBeVisible();await t.getByTitle('Fiche Personnage',{exact:true}).click();await ongletDeLaFiche(t,'Lancer un test');
        const progression=t.locator('[data-progression-alien]');await progression.locator('summary').first().click();await expect(progression.getByText(/PX 7 ; Récit 3\/3/)).toBeVisible();await expect(progression.getByRole('button')).toHaveCount(0);
        for(const largeur of [360,768,1180]){await t.setViewportSize({width:largeur,height:1200});expect(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await photographier(progression,`jeu-alien-a7-tablette-${largeur}`);}
        const publics=charges.filter(x=>{try{return JSON.parse(x).type==='sync';}catch{return false;}});expect(publics.length).toBeGreaterThan(0);expect(publics.join('')).not.toContain(secret);
        // Le fil privé à la reconnexion contient bien la remise à ce seul PJ.
        expect(charges.some(x=>x.includes(secret))).toBe(true);
    }finally{await nav.close();}
}

/** A5 : réserves réelles, privations, radiations, charge et reprise dans le vrai Hub. */
async function sceneDeSurvieAlien(c:ContexteDeScene):Promise<void>{
    const f=gmos.fenetre;
    await ecrireLaFiche(c,{androide:false,force:2,endurance:2,sante:2,niveau_de_stress:3,air:8,eau:5,nourriture:1,energie:2,affame:false,dehydrate:false,epuise:false,gele:false,
        'field-1786782860390':0,rads_permanents:0,inventaire:'Lampe\nOutil','field-1786783108730':'',
        _gmos_combat_alien:{version:1,temps:{round:0,tour:0,quart:0,jour:0},critiques:[],blessureTraitee:[],blessures:[],mort:false,armes:{}},
        _gmos_survie_alien:{version:1,actif:false,collectif:false,taches:[],traites:[],sorties:{},joursSansSommeil:1,froid:'quart',zone:false,manqueAir:0,dangerAir:false,dangerRadiations:false,poids:{}}});
    const ouvrir=async()=>{await f.waitForTimeout(750);await f.reload();await attendreLHydratation(gmos);await vue(c.campagne,'players',{joueur:JOUEUR,personnage:c.personnage});const p=f.locator('[data-survie-alien]').first();await p.getByText('Survie Alien',{exact:true}).click();return p;};
    let survie=await ouvrir();
    const lire=()=>f.evaluate(id=>(window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p=>p.characters).find(c=>c.id===id)!.sheetData!,c.personnage);
    const hasard=async(des:number[],action:()=>Promise<void>)=>{await f.evaluate(ds=>{const w=window as unknown as {hasardAlien?:()=>number};w.hasardAlien=Math.random;Math.random=()=>ds.shift()??0.2;},des);try{await action();}finally{await f.evaluate(()=>{Math.random=(window as unknown as {hasardAlien:()=>number}).hasardAlien;});}};
    await survie.getByLabel('Suivre les consommables en pénurie').check();
    await survie.getByRole('button',{name:'Demander le test — Air',exact:true}).click();
    await hasard([0,0,0.2,0.2,0.99,0.2],()=>survie.getByRole('button',{name:'Résoudre : Air : utilisation confirmée par Maman',exact:true}).click());
    expect((await lire()).air).toBe(6);expect((await lire()).niveau_de_stress).toBe(3);
    const fenetre=await gmos.application.browserWindow(f);await fenetre.evaluate(w=>w.setContentSize(2160,1800));
    await photographier(survie.locator('[data-reserves-alien]'),'jeu-alien-a5-reserves');
    await survie.getByLabel('Déshydraté',{exact:true}).check();await survie.getByRole('button',{name:'Valider quart — survie',exact:true}).click();
    await survie.getByRole('button',{name:'Résoudre : Déshydratation : échéance par Quart',exact:true}).click();expect((await lire()).sante).toBe(1);expect((await lire()).niveau_de_stress).toBe(4);
    const sante=f.locator('[data-sante-alien]').first();await expect(sante.getByRole('button',{name:'Un Tour de repos écoulé : Santé +1',exact:true})).toBeDisabled();
    await photographier(survie.locator('[data-etats-survie]'),'jeu-alien-a5-privations');
    await survie.getByRole('button',{name:'Boisson prise : commencer le Quart de récupération',exact:true}).click();expect((await lire()).dehydrate).toBe(true);
    await survie.getByRole('button',{name:'Valider quart — survie',exact:true}).click();expect((await lire()).dehydrate).toBe(false);
    await sante.getByRole('button',{name:'Un Tour de repos écoulé : Santé +1',exact:true}).click();expect((await lire()).sante).toBe(2);
    await survie.getByLabel('Réserves communes à la campagne').check();await survie.getByLabel('Quantité confirmée — Eau',{exact:true}).fill('8');await survie.getByRole('button',{name:'Renseigner Eau',exact:true}).click();
    await survie.getByRole('button',{name:'Demander le test — Eau',exact:true}).click();await hasard([0,0.2,0.2,0.2,0.2,0.2],()=>survie.getByRole('button',{name:'Résoudre : Eau : utilisation confirmée par Maman',exact:true}).click());
    expect((await lire()).eau).toBe(5);await expect(survie.getByText('Eau : 7',{exact:true})).toBeVisible();
    await survie.locator('[data-encombrement-alien]').locator('summary').click();await survie.getByLabel('Lampe — masse',{exact:true}).fill('0.5');await survie.getByLabel('Outil — masse',{exact:true}).fill('2');
    await survie.getByLabel('Autres charges portées (armure, bouteilles, batteries ; zéro si aucune)',{exact:true}).fill('0.25');
    await survie.getByRole('button',{name:'Reporter la charge sur la fiche',exact:true}).click();expect((await lire())['field-1786783213114']).toBe(5.75);
    await photographier(survie.locator('[data-encombrement-alien]'),'jeu-alien-a5-encombrement');
    await survie.getByLabel('Réserves communes à la campagne').uncheck();
    await ecrireLaFiche(c,{'field-1786782860390':2});survie=await ouvrir();
    await survie.getByRole('button',{name:'Demander un Rad reçu',exact:true}).click();await hasard([0,0.2,0.2],()=>survie.getByRole('button',{name:'Résoudre : Un Rad reçu, confirmé par Maman',exact:true}).click());
    expect((await lire()).sante).toBe(1);expect(((await lire())._gmos_combat_alien as {critiques:unknown[]}).critiques).toHaveLength(0);
    await survie.getByRole('button',{name:'Valider quart — survie',exact:true}).click();await hasard([0],()=>survie.getByRole('button',{name:'Résoudre : Hors zone : élimination possible d’un Rad',exact:true}).click());
    expect((await lire()).rads_permanents).toBe(1);expect((await lire())['field-1786782860390']).toBe(3);
    await survie.getByRole('button',{name:'Valider quart — survie',exact:true}).click();await hasard([0.99],()=>survie.getByRole('button',{name:'Résoudre : Hors zone : élimination possible d’un Rad',exact:true}).click());
    expect((await lire())['field-1786782860390']).toBe(2);await photographier(survie.locator('[data-radiations-alien]'),'jeu-alien-a5-radiations');
    await survie.getByLabel('Zone irradiée').selectOption('round');await expect(f.locator('[data-sante-alien]').first().getByRole('button',{name:'Un Tour de repos écoulé : Santé +1',exact:true})).toBeDisabled();await survie.getByLabel('Zone irradiée').selectOption('non');
    await survie.getByRole('button',{name:'Valider tour — survie',exact:true}).click();survie=await ouvrir();
    await expect(survie.getByRole('button',{name:'Résoudre : Air : tour 1',exact:true})).toBeVisible();await photographier(survie.locator('[data-echeances-survie]'),'jeu-alien-a5-echeances');
    await hasard([0.2,0.2,0.2,0.2,0.2,0.2],()=>survie.getByRole('button',{name:'Résoudre : Air : tour 1',exact:true}).click());expect((await lire()).air).toBe(6);
    await survie.getByLabel('Déshydraté',{exact:true}).check();
    const nav=await chromium.launch({channel:'msedge',args:['--mute-audio']});
    try{
        const ctx=await nav.newContext({viewport:{width:360,height:1200},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',storageState:stockageTabletteAlien});
        await ctx.route('**/*',route=>{const u=new URL(route.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?route.continue():route.abort();});
        const t=await ctx.newPage();await t.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);await expect(t.getByText('Connecté',{exact:true})).toBeVisible();await t.getByTitle('Fiche Personnage',{exact:true}).click();await ongletDeLaFiche(t,'Lancer un test');
        const suivi=t.locator('[data-survie-alien]');await suivi.getByText('Survie Alien',{exact:true}).click();await expect(suivi.getByLabel('Déshydraté',{exact:true})).toBeChecked();await expect(suivi.getByText(/Total : 2 Rads, dont 1 permanents/)).toBeVisible();await expect(suivi.getByRole('button')).toHaveCount(0);
        for(const largeur of [360,768,1180]){await t.setViewportSize({width:largeur,height:1200});expect(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await photographier(suivi.locator('[data-etats-survie]'),`jeu-alien-a5-tablette-${largeur}`);}
    }finally{await nav.close();}
    await fenetre.evaluate(w=>w.setContentSize(1440,900));const carte=await entrerEnCombat(c);await expect(carte.getByText(/Récupération de Santé interdite : Déshydraté/).first()).toBeVisible();await expect(carte.locator('[data-survie-alien]')).toBeVisible();
}

/** A4 : ancien Stress ignoré, D6 aggravé, Arrêt puis deux interventions distinctes. */
async function sceneDuSynthetiqueAlien(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await ecrireLaFiche(c, { androide: true, force: 4, agilite: 4, combat_rapproche: 2, sante: 4, niveau_de_stress: 5, panique_en_cours: 0,
        _gmos_combat_alien: { version: 1, temps: {round:0,tour:0,quart:0,jour:0}, critiques: [], blessureTraitee: [], blessures: [], mort: false, armes: {} } });
    await vue(c.campagne, 'players', {joueur:JOUEUR,personnage:c.personnage});
    let panneau = f.locator('[data-panneau-de-jet]').first(), sante = panneau.locator('[data-sante-alien]');
    for (const [i, champ] of ['force','combat_rapproche','niveau_de_stress'].entries()) await panneau.locator('select').nth(i).selectOption(champ);
    const hasard = async (n: number, action: () => Promise<void>) => {
        await f.evaluate(n => {const w=window as unknown as {hasardAlien?:()=>number};w.hasardAlien=Math.random;Math.random=()=>n;},n);
        try { await action(); } finally { await f.evaluate(()=>{Math.random=(window as unknown as {hasardAlien:()=>number}).hasardAlien;}); }
    };
    const lire = () => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p=>p.characters).find(c=>c.id===id)!.sheetData!, c.personnage);
    await hasard(0,()=>panneau.getByRole('button',{name:'Lancer',exact:true}).click());
    expect((await lire()).niveau_de_stress).toBe(5);
    await expect(panneau.getByText(/0 de Stress/).first()).toBeVisible();
    await expect(panneau.getByRole('button',{name:'Test de Panique',exact:true})).toHaveCount(0);
    await expect(panneau.getByRole('button',{name:/Forcer le jet/})).toBeDisabled();
    await sante.getByLabel('Dégâts entrants').fill('4'); await sante.getByLabel('Dégâts d’une attaque (armure applicable)').uncheck();
    await sante.getByRole('button',{name:'Préparer ce coup'}).click();
    await sante.getByRole('button',{name:'Lancer la Protection'}).click(); await sante.getByRole('button',{name:'Appliquer les dégâts restants'}).click();
    await expect(panneau.getByRole('button',{name:'Lancer',exact:true})).toBeEnabled();
    await hasard(0.55, async()=>{await sante.getByRole('button',{name:'Tirer le prochain critique synthétique (D6)'}).click();await expect(sante.getByText('4 — Dislocation de la tête')).toBeVisible();});
    // Deuxième coup à zéro, même D6 : 4 devient 5, sans détruire le premier reçu.
    await sante.getByLabel('Dégâts entrants').fill('1'); await sante.getByRole('button',{name:'Préparer ce coup'}).click();
    await sante.getByRole('button',{name:'Lancer la Protection'}).click(); await sante.getByRole('button',{name:'Appliquer les dégâts restants'}).click();
    await hasard(0.55, async()=>{await sante.getByRole('button',{name:'Tirer le prochain critique synthétique (D6)'}).click();await expect(sante.getByText('5 — Grave rupture du châssis')).toBeVisible();});
    await photographier(sante.locator('[data-synthetique-alien]'),'jeu-alien-a4-avaries');
    // Un troisième coup provoque l'Arrêt du système.
    await sante.getByRole('button',{name:'Préparer ce coup'}).click();await sante.getByRole('button',{name:'Lancer la Protection'}).click();await sante.getByRole('button',{name:'Appliquer les dégâts restants'}).click();
    await hasard(0.99,async()=>{await sante.getByRole('button',{name:'Tirer le prochain critique synthétique (D6)'}).click();await expect(sante.getByText('6 — Arrêt du système')).toBeVisible();});
    await expect(panneau.getByRole('button',{name:'Lancer',exact:true})).toBeDisabled();
    await sante.getByLabel('Source d’énergie disponible').check();await sante.getByRole('button',{name:'Commencer la réactivation (un Tour)'}).click();
    await sante.getByLabel('Réussites de Comtech validées').fill('1');await sante.getByLabel('Trauma mental permanent choisi avec Maman').fill('Mémoire fragmentée — validée par Maman');
    await expect(sante.getByRole('button',{name:'Appliquer le résultat de Comtech'})).toBeDisabled();
    await sante.getByRole('button',{name:'Valider un tour',exact:true}).click();await sante.getByRole('button',{name:'Appliquer le résultat de Comtech'}).click();expect((await lire()).sante).toBe(0);
    await sante.getByRole('button',{name:'Commencer la réparation (un Quart)'}).click();
    await f.waitForTimeout(750);await f.reload();await attendreLHydratation(gmos);await vue(c.campagne,'players',{joueur:JOUEUR,personnage:c.personnage});
    panneau=f.locator('[data-panneau-de-jet]').first();sante=panneau.locator('[data-sante-alien]');
    await expect(sante.getByText(/Réparation en cours/)).toBeVisible();
    // Les réglages du prochain jet sont locaux au panneau et se choisissent à nouveau après fermeture.
    for (const [i, champ] of ['force','combat_rapproche','niveau_de_stress'].entries()) await panneau.locator('select').nth(i).selectOption(champ);
    await photographier(sante.locator('[data-synthetique-alien]'),'jeu-alien-a4-reactivation');
    const nav=await chromium.launch({channel:'msedge',args:['--mute-audio']});
    try {
        const ctx=await nav.newContext({viewport:{width:360,height:1200},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',storageState:stockageTabletteAlien});
        await ctx.route('**/*',route=>{const u=new URL(route.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?route.continue():route.abort();});
        const t=await ctx.newPage();await t.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);await expect(t.getByText('Connecté',{exact:true})).toBeVisible();await t.getByTitle('Fiche Personnage',{exact:true}).click();await ongletDeLaFiche(t,'Lancer un test');
        const suivi=t.locator('[data-synthetique-alien]'); await expect(suivi.getByText(/Réparation en cours/)).toBeVisible();
        await expect(suivi.getByText('6 — Arrêt du système')).toBeVisible();await expect(suivi.getByRole('button')).toHaveCount(0);
        for(const largeur of [360,768,1180]) {await t.setViewportSize({width:largeur,height:1200});expect(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await photographier(suivi,`jeu-alien-a4-tablette-${largeur}`);}
        await sante.getByRole('button',{name:'Valider un quart',exact:true}).click();await sante.getByLabel('Réussites de Comtech validées').fill('1');await sante.getByRole('button',{name:'Appliquer le résultat de Comtech'}).click();
        expect((await lire()).sante).toBe(4);expect((await lire()).niveau_de_stress).toBe(5);
        await expect(suivi.getByText('6 — Arrêt du système')).toHaveCount(0);await expect(suivi.getByText(/Trauma mental permanent : Mémoire fragmentée/)).toBeVisible();
        await expect(panneau.getByRole('button',{name:'Lancer',exact:true})).toBeEnabled();
    } finally {await nav.close();}
    const carte=await entrerEnCombat(c);await expect(carte.locator('[data-sante-alien]').getByText(/Santé synthétique : 4/)).toBeVisible();
}

/** A3 : tir auto, vraie protection puis critique humain et soins séparés, sur profil jetable. */
async function sceneDuCombatAlien(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await ecrireLaFiche(c,{force:4,agilite:4,endurance:2,combat_a_distance:2,sante:4,niveau_de_stress:0,panique_en_cours:0,talent:'Rechargement rapide',
        'field-1786783108730':'Fusil de démonstration',armes_bonus:'+1',armes_degats:'2',armes_portees:'Longue',armes_proprietes:'Munitions, mode auto, perce-armure',
        'field-1786783170092':'5',_gmos_combat_alien:{version:1,temps:{round:0,tour:0,quart:0,jour:0},critiques:[],blessureTraitee:[],blessures:[],mort:false,armes:{}}});
    await f.waitForTimeout(750); await f.reload(); await attendreLHydratation(gmos); await vue(c.campagne,'players',{joueur:JOUEUR,personnage:c.personnage});
    let panneau = f.locator('[data-panneau-de-jet]').first();
    for (const [i,champ] of ['agilite','combat_a_distance','niveau_de_stress'].entries()) await panneau.locator('select').nth(i).selectOption(champ);
    await panneau.getByLabel('Arme de la fiche').selectOption('0');
    await panneau.getByLabel('Chargeurs complets réellement portés').fill('2');
    await panneau.getByRole('button',{name:'Confirmer l’état initial du chargeur'}).click();
    await panneau.getByLabel(/Visée préalable/).check(); await panneau.getByLabel(/Mode automatique/).check();
    await f.evaluate(() => { const w = window as unknown as {hasardAlien?:()=>number};w.hasardAlien=Math.random;
        const d=[0.99,0.99,0.99,0.99,...Array(7).fill(0.2),0];Math.random=()=>d.shift()??0.2; });
    try { await panneau.getByRole('button',{name:'Lancer',exact:true}).click(); }
    finally { await f.evaluate(() => {Math.random=(window as unknown as {hasardAlien:()=>number}).hasardAlien;}); }
    const lire = () => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p=>p.characters).find(c=>c.id===id)!.sheetData!,c.personnage);
    expect((await lire()).niveau_de_stress).toBe(1);
    expect(((await lire())._gmos_combat_alien as {armes:Record<string,{vide:boolean}>}).armes['0'].vide).toBe(false);
    await f.evaluate(() => { const w=window as unknown as {hasardAlien?:()=>number};w.hasardAlien=Math.random;Math.random=()=>0; });
    try { await panneau.getByRole('button',{name:'Test de Panique',exact:true}).click(); }
    finally { await f.evaluate(() => {Math.random=(window as unknown as {hasardAlien:()=>number}).hasardAlien;}); }
    expect(((await lire())._gmos_combat_alien as {armes:Record<string,{vide:boolean}>}).armes['0'].vide).toBe(true);
    await panneau.getByLabel(/Cible secondaire à Courte portée/).fill('Adversaire B');
    await panneau.getByRole('button',{name:'Affecter un six à cette cible'}).click();
    await panneau.getByLabel('Cible des prochains éclats').selectOption('Adversaire B');
    await panneau.getByRole('button',{name:'Dégâts +1',exact:true}).click();
    await expect(panneau.getByText('Adversaire B : 3 dégâts préparés avant protection.')).toBeVisible();
    await photographier(panneau.locator('[data-suites-alien]'),'jeu-alien-a3-rafale');
    await panneau.getByRole('button',{name:'Recharger — action rapide'}).click();
    await expect(panneau.getByRole('button',{name:'Recharger — action rapide'})).toBeDisabled();
    await photographier(panneau.locator('[data-munitions-alien]'),'jeu-alien-a3-chargeurs');
    let sante = panneau.locator('[data-sante-alien]');
    await sante.getByLabel('Dégâts entrants').fill('5'); await sante.getByLabel('Protection d’un abri préalable').fill('2');
    await sante.getByLabel('Propriété contre la protection').selectOption('perce-armure');
    await sante.getByRole('button',{name:'Préparer ce coup'}).click();
    await f.evaluate(() => { const w=window as unknown as {hasardAlien?:()=>number};w.hasardAlien=Math.random;const d=[0.99,0.2,0.2,0.2];Math.random=()=>d.shift()??0.2; });
    try { await sante.getByRole('button',{name:'Lancer la Protection'}).click(); }
    finally { await f.evaluate(() => {Math.random=(window as unknown as {hasardAlien:()=>number}).hasardAlien;}); }
    await sante.getByRole('button',{name:'Appliquer les dégâts restants'}).click();
    expect((await lire()).sante).toBe(0); expect((await lire()).niveau_de_stress).toBe(2);
    await expect(panneau.getByRole('button',{name:'Lancer',exact:true})).toBeDisabled();
    await photographier(sante.locator('[data-coup-alien]'),'jeu-alien-a3-protection');
    await f.waitForTimeout(750); await f.reload(); await attendreLHydratation(gmos); await vue(c.campagne,'players',{joueur:JOUEUR,personnage:c.personnage});
    panneau=f.locator('[data-panneau-de-jet]').first();sante=panneau.locator('[data-sante-alien]');
    await expect(sante.getByRole('button',{name:'Appliquer les dégâts restants'})).toBeDisabled();
    await f.evaluate(() => {const w=window as unknown as {hasardAlien?:()=>number};w.hasardAlien=Math.random;Math.random=()=>0.55;});
    try { await sante.getByRole('button',{name:'Tirer ce critique humain (D66)'}).click(); await expect(sante.getByText('44 — Poumon perforé')).toBeVisible(); }
    finally { await f.evaluate(() => {Math.random=(window as unknown as {hasardAlien:()=>number}).hasardAlien;}); }
    await sante.getByLabel('Réussites de Soins médicaux validées').fill('2'); await sante.getByLabel(/Soignant \(/).fill('Lambert');
    await sante.getByRole('button',{name:'Relever par premiers soins'}).click(); expect((await lire()).sante).toBe(2);
    await sante.getByRole('button',{name:'Valider un jour',exact:true}).click();
    await f.evaluate(() => {const w=window as unknown as {hasardAlien?:()=>number};w.hasardAlien=Math.random;Math.random=()=>0.99;});
    try { await sante.getByRole('button',{name:'Tester le Trépas (sans Stress)'}).click(); }
    finally { await f.evaluate(() => {Math.random=(window as unknown as {hasardAlien:()=>number}).hasardAlien;}); }
    await expect(sante.getByRole('button',{name:'Tester le Trépas (sans Stress)'})).toHaveCount(0);
    await sante.getByLabel('Réussites de Soins médicaux validées').fill('0');
    await sante.getByRole('button',{name:/Stabiliser — malus 0/}).click();
    await expect(sante.getByRole('button',{name:/Stabiliser — malus 0/})).toBeDisabled();
    await sante.getByLabel(/Qualité du matériel/).fill('1'); await sante.getByLabel('Réussites de Soins médicaux validées').fill('1');
    await sante.getByRole('button',{name:/Stabiliser — malus 0/}).click();
    await sante.getByRole('button',{name:'Soins quotidiens réussis : durée ÷2'}).click();
    await expect(sante.getByRole('button',{name:'Soins quotidiens réussis : durée ÷2'})).toBeDisabled();
    await sante.getByRole('button',{name:'Un Tour de repos écoulé : Santé +1'}).click(); expect((await lire()).sante).toBe(3);
    await expect(sante.getByText(/Guérison restante : 1.5 jour/)).toBeVisible();
    await photographier(sante.locator('[data-blessure-alien]'),'jeu-alien-a3-soins');
    const carte = await entrerEnCombat(c);
    await expect(carte.locator('[data-sante-alien]').getByText('44 — Poumon perforé')).toBeVisible();
    await expect(carte.locator('[data-sante-alien]').getByText(/Santé : 3\./)).toBeVisible();
    await expect(carte.getByRole('button',{name:'Tirer ce critique humain (D66)'})).toHaveCount(0);
    expect(stockageTabletteAlien).toBeDefined();
    const nav=await chromium.launch({channel:'msedge',args:['--mute-audio']});
    try {
        const ctx=await nav.newContext({viewport:{width:360,height:1000},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce',storageState:stockageTabletteAlien});
        await ctx.route('**/*',route=>{const u=new URL(route.request().url());return u.hostname==='127.0.0.1'||['data:','blob:'].includes(u.protocol)?route.continue():route.abort();});
        // Reprendre l'identité ET son secret local de la scène A1, comme le même navigateur rouvert.
        const t=await ctx.newPage(); await t.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
        await expect(t.getByText('Connecté',{exact:true})).toBeVisible();
        await t.getByTitle('Fiche Personnage',{exact:true}).click();await ongletDeLaFiche(t,'Lancer un test'); const suivi=t.locator('[data-sante-alien]');
        await expect(suivi.getByText('44 — Poumon perforé')).toBeVisible(); await expect(suivi.getByRole('button')).toHaveCount(0);
        for(const largeur of [360,768,1180]) {await t.setViewportSize({width:largeur,height:1000});expect(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await photographier(suivi,`jeu-alien-a3-tablette-${largeur}`);}
    } finally {await nav.close();}
}

/** A2 : équipement réel, opposition, dépenses persistantes et malus sur le Stress. */
async function sceneDesJetsAlien(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await ecrireLaFiche(c, { force: 5, combat_rapproche: 5, niveau_de_stress: 3, panique_en_cours: 0,
        'field-1786783108730': 'Fusil de démonstration', armes_bonus: '+2', armes_degats: '2', armes_portees: 'Longue' });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    let panneau = f.locator('[data-panneau-de-jet]').first();
    const fermerContagion = panneau.getByRole('button', { name: 'Aucun autre personnage concerné' });
    while (await fermerContagion.count()) await fermerContagion.first().click();
    for (const [i, champ] of ['force', 'combat_rapproche', 'niveau_de_stress'].entries()) await panneau.locator('select').nth(i).selectOption(champ);
    await panneau.getByLabel('Arme de la fiche').selectOption('0');
    await panneau.getByLabel('Personnes qui aident').selectOption('3');
    await panneau.getByLabel('Rôle dans le test').selectOption('attaquant');
    // Les dés seuls (`rollYZE`, qui garde son nom dans la version construite) tirent la file : un autre
    // tirage pris au passage (un identifiant) mangeait un six, et la scène lisait trois six au lieu de
    // quatre (relevé le 06/12, § 1 bis).
    await f.evaluate(() => { const w = window as unknown as { hasardAlien?: () => number }; const vrai = Math.random; w.hasardAlien = vrai;
        const d = [0.99, 0.99, 0.99, 0.99]; Math.random = () => (new Error().stack ?? '').includes('rollYZE') ? (d.shift() ?? 0.2) : vrai(); });
    try { await panneau.getByRole('button', { name: 'Lancer', exact: true }).click(); }
    finally { await f.evaluate(() => { Math.random = (window as unknown as { hasardAlien: () => number }).hasardAlien; }); }
    await expect(panneau.getByText(/→ 15 dés de base, 3 de Stress/).first()).toBeVisible();
    await expect(panneau.getByRole('button', { name: 'Dégâts +1', exact: true })).toBeDisabled();
    await panneau.getByLabel('Réussites du défenseur').fill('1');
    await panneau.getByRole('button', { name: 'Résoudre l’opposition' }).click();
    await expect(panneau.getByText('Actions d’éclat disponibles : 2.')).toBeVisible();
    await panneau.getByRole('button', { name: 'Dégâts +1', exact: true }).click();
    await expect(panneau.getByText(/Dégâts préparés : 2 \+ 1 = 3/)).toBeVisible();
    await expect(panneau.getByRole('button', { name: /Forcer le jet/ })).toBeDisabled();
    await photographier(panneau.locator('[data-preparation-alien]'), 'jeu-alien-a2-preparation');
    await photographier(panneau.locator('[data-suites-alien]'), 'jeu-alien-a2-opposition');
    await f.waitForTimeout(750); await f.reload(); await attendreLHydratation(gmos);
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau.getByText('Actions d’éclat disponibles : 1.')).toBeVisible();
    await panneau.getByRole('button', { name: 'Désarmer', exact: true }).click();
    await expect(panneau.getByText('Actions d’éclat disponibles : 0.')).toBeVisible();
    await expect(panneau.getByRole('button', { name: 'Dégâts +1', exact: true })).toBeDisabled();
    await photographier(panneau.locator('[data-suites-alien]'), 'jeu-alien-a2-reprise');
    await ecrireLaFiche(c, { force: 2, combat_rapproche: 0, niveau_de_stress: 3 });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    panneau = f.locator('[data-panneau-de-jet]').first();
    for (const [i, champ] of ['force', 'combat_rapproche', 'niveau_de_stress'].entries()) await panneau.locator('select').nth(i).selectOption(champ);
    await panneau.getByLabel('Modificateur de situation').fill('-4');
    await expect(panneau.getByText(/→ 0 dés de base, 1 de Stress/).first()).toBeVisible();
    await panneau.getByLabel('Modificateur de situation').fill('-5');
    await expect(panneau.getByRole('button', { name: 'Lancer', exact: true })).toBeDisabled();
    await expect(panneau.getByText(/Aucun dé ne reste/)).toBeVisible();
    await photographier(panneau.locator('[data-preparation-alien]'), 'jeu-alien-a2-malus');
}

/** Le vrai Hub et son transport : verdict, écriture de fiche et reprise à trois tailles. */
async function sceneDePaniqueAlienTablette(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await f.evaluate(({ campagne, personnage }) => {
        const s = (window as unknown as Fenetre).useSessionOSStore;
        s.setState(etat => ({ sessions: [{ ...etat.sessions[0], id: 'alien-seance-a1', campaignId: campagne,
            status: 'active', sessionEntityIds: [personnage, 'alien-ami-a1'], publicSummary: '' }] }));
        const joueur = s.getState().players.find(p => p.characters.some(x => x.id === personnage))!;
        const pj = joueur.characters.find(x => x.id === personnage)!;
        s.getState().updateCharacter(joueur.id, personnage, { sheetData: { ...pj.sheetData, niveau_de_stress: 4,
            panique_en_cours: 0, _gmos_panique_alien: { version: 1, traites: [], demandes: [], historique: [], traumaEnAttente: false, traumatismes: [] } } });
    }, { campagne: c.campagne, personnage: c.personnage });
    const navigateur = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
    try {
        const contexte = await navigateur.newContext({ viewport: { width: 360, height: 1000 }, hasTouch: true,
            isMobile: true, locale: 'fr-FR', serviceWorkers: 'block', reducedMotion: 'reduce' });
        await contexte.addInitScript(() => localStorage.setItem('gmos-tablet-uuid', 'alien-a1-tablette'));
        await contexte.route('**/*', route => {
            const url = new URL(route.request().url());
            return url.hostname === '127.0.0.1' || ['data:', 'blob:'].includes(url.protocol) ? route.continue() : route.abort();
        });
        const tablette = await contexte.newPage();
        await tablette.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
        await tablette.getByRole('button', { name: new RegExp(c.nom) }).click();
        await expect(tablette.getByText('Connecté', { exact: true })).toBeVisible();
        await tablette.getByTitle('Fiche Personnage', { exact: true }).click();
        await ongletDeLaFiche(tablette, 'Lancer un test');
        let panneau = tablette.locator('[data-panneau-de-jet]').first();
        for (const [i, champ] of ['force', 'combat_rapproche', 'niveau_de_stress'].entries()) await panneau.locator('select').nth(i).selectOption(champ);
        await tablette.evaluate(() => {
            const w = window as unknown as { hasardAlien?: () => number }; w.hasardAlien = Math.random;
            const tirages = [0.99, 0.99, 0.2, 0.2, 0.2, 0.2, 0, 0.2, 0.2, 0.2];
            Math.random = () => tirages.shift() ?? 0.2;
        });
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        await expect(panneau.getByText(/Résultat provisoire/)).toBeVisible();
        await tablette.evaluate(() => { Math.random = () => 0.99; });
        await panneau.getByRole('button', { name: 'Test de Panique', exact: true }).click();
        await tablette.evaluate(() => { Math.random = (window as unknown as { hasardAlien: () => number }).hasardAlien; });
        await expect(panneau.getByText('Figé (10)', { exact: true })).toBeVisible();
        await expect(panneau.getByText(/Action annulée :/)).toBeVisible();
        await expect(panneau.getByRole('button', { name: /Dépenser un Point de Récit/ })).toBeDisabled();
        await expect(panneau.getByText(/Contagion : choisir/)).toHaveCount(0);
        const lire = () => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().players
            .flatMap(p => p.characters).find(x => x.id === id)!.sheetData!, c.personnage);
        await expect.poll(async () => (await lire()).niveau_de_stress).toBe(5);
        await expect.poll(async () => (await lire()).panique_en_cours).toBe(10);
        for (const largeur of [360, 768, 1180]) {
            await tablette.setViewportSize({ width: largeur, height: 1000 });
            await expect.poll(() => tablette.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
            await panneau.screenshot({ path: path.join(SORTIE, `jeu-alien-panique-tablette-${largeur}.jpg`), type: 'jpeg', quality: 82 });
        }
        await tablette.reload();
        await expect(tablette.getByText('Connecté', { exact: true })).toBeVisible();
        await tablette.getByTitle('Fiche Personnage', { exact: true }).click();
        await ongletDeLaFiche(tablette, 'Lancer un test');
        panneau = tablette.locator('[data-panneau-de-jet]').first();
        await expect(panneau.getByText('Figé (10)', { exact: true })).toBeVisible();
        expect((await lire()).niveau_de_stress).toBe(5);
        if ((c.pilote.gameDriver as { jet?: { alien?: unknown } }).jet?.alien) {
            await ecrireLaFiche(c, { niveau_de_stress: 0, panique_en_cours: 0, 'field-1786783108730': 'Pistolet de test', armes_bonus: '+2', armes_degats: '2', armes_portees: 'Moyenne' });
            await tablette.reload(); await expect(tablette.getByText('Connecté', { exact: true })).toBeVisible();
            await tablette.getByTitle('Fiche Personnage', { exact: true }).click();
            await ongletDeLaFiche(tablette, 'Lancer un test');
            panneau = tablette.locator('[data-panneau-de-jet]').first();
            for (const [i, champ] of ['force', 'combat_rapproche', 'niveau_de_stress'].entries()) await panneau.locator('select').nth(i).selectOption(champ);
            await tablette.setViewportSize({ width: 360, height: 1000 });
            await panneau.getByLabel('Arme de la fiche').selectOption('0');
            await tablette.evaluate(() => { const w = window as unknown as { hasardAlien?: () => number }; w.hasardAlien = Math.random;
                const d = [0.99, 0.99]; Math.random = () => d.shift() ?? 0.2; });
            try { await panneau.getByRole('button', { name: 'Lancer', exact: true }).click(); }
            finally { await tablette.evaluate(() => { Math.random = (window as unknown as { hasardAlien: () => number }).hasardAlien; }); }
            await panneau.getByRole('button', { name: 'Dégâts +1', exact: true }).click();
            await expect.poll(async () => ((await lire())._gmos_jet_alien as { eclats: unknown[] })?.eclats.length).toBe(1);
            for (const largeur of [360, 768, 1180]) {
                await tablette.setViewportSize({ width: largeur, height: 1000 });
                expect(await tablette.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
                const suites = panneau.locator('[data-suites-alien]');
                await suites.scrollIntoViewIfNeeded();
                await suites.screenshot({ path: path.join(SORTIE, `jeu-alien-a2-tablette-${largeur}.jpg`), type: 'jpeg', quality: 82 });
            }
            await tablette.reload(); await expect(tablette.getByText('Connecté', { exact: true })).toBeVisible();
            await tablette.getByTitle('Fiche Personnage', { exact: true }).click();
            await ongletDeLaFiche(tablette, 'Lancer un test');
            panneau = tablette.locator('[data-panneau-de-jet]').first();
            await expect(panneau.getByText('Actions d’éclat disponibles : 0.')).toBeVisible();
            await expect(panneau.getByRole('button', { name: 'Dégâts +1', exact: true })).toBeDisabled();
        }
        stockageTabletteAlien = await contexte.storageState();
    } finally { await navigateur.close(); }
}

/** A0/A1 : vrais composants, export de David, personnages et profil jetables. */
async function scenesDePaniqueAlien(c: ContexteDeScene): Promise<void> {
    const f = gmos.fenetre;
    await f.evaluate(({ personnage, campagne }) => {
        const s = (window as unknown as Fenetre).useSessionOSStore;
        const joueur = s.getState().players.find(p => p.characters.some(x => x.id === personnage))!;
        const pj = joueur.characters.find(x => x.id === personnage)!;
        s.getState().updateCharacter(joueur.id, personnage, { sheetData: { ...pj.sheetData,
            force: 4, sante: 4, empathie: 2, niveau_de_stress: 4, panique_en_cours: 0,
            _gmos_panique_alien: { version: 1, traites: [], demandes: [], historique: [], traumaEnAttente: false, traumatismes: [] },
        } });
        s.setState(etat => ({ players: etat.players.map(p => p.id === joueur.id ? { ...p, characters: [...p.characters, {
            id: 'alien-ami-a1', name: 'Lambert — amie de test', portraitUrl: '', campaignId: campagne,
            templateId: pj.templateId, sheetData: { niveau_de_stress: 2, force: 3, sante: 3 },
        }] } : p) }));
    }, { personnage: c.personnage, campagne: c.campagne });
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    let panneau = f.locator('[data-panneau-de-jet]').first();
    for (const [i, champ] of ['force', 'combat_rapproche', 'niveau_de_stress'].entries()) await panneau.locator('select').nth(i).selectOption(champ);
    await f.evaluate(() => {
        const w = window as unknown as { hasardAlien?: () => number };
        w.hasardAlien = Math.random;
        const tirages = [0.99, 0.99, 0.2, 0.2, 0.2, 0.2, 0, 0.2, 0.2, 0.2];
        Math.random = () => tirages.shift() ?? 0.2;
    });
    try {
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        await expect(panneau.getByText(/Résultat provisoire/)).toBeVisible();
        await expect(panneau.getByRole('button', { name: /Dépenser un Point de Récit/ })).toBeDisabled();
        await photographierLePanneau(panneau, 'jeu-alien-provisoire');
        await f.evaluate(() => { Math.random = () => 0.99; });
        await panneau.getByRole('button', { name: 'Test de Panique', exact: true }).click();
        await expect(panneau.getByText(/Action annulée :/)).toBeVisible();
        await expect(panneau.getByText('Figé (10)', { exact: true })).toBeVisible();
        await panneau.getByRole('checkbox',{name:'Lambert — amie de test',exact:true}).check();
        await panneau.getByRole('button', { name: 'Appliquer la contagion de Figé' }).click();
        await expect.poll(() => f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.getState().players
            .flatMap(p => p.characters).find(x => x.id === 'alien-ami-a1')?.sheetData?.niveau_de_stress)).toBe(3);
        await photographierLePanneau(panneau, 'jeu-alien-action-annulee');
    } finally {
        await f.evaluate(() => { const w = window as unknown as { hasardAlien?: () => number }; if (w.hasardAlien) Math.random = w.hasardAlien; });
    }
    await f.waitForTimeout(750); // Laisser se terminer la persistance asynchrone du profil jetable.
    await f.reload();
    await attendreLHydratation(gmos);
    await vue(c.campagne, 'players', { joueur: JOUEUR, personnage: c.personnage });
    panneau = f.locator('[data-panneau-de-jet]').first();
    await expect(panneau.getByText('Figé (10)', { exact: true })).toBeVisible();
    const lireStress = () => f.evaluate(({ id }) => (window as unknown as Fenetre).useSessionOSStore.getState().players
        .flatMap(p => p.characters).find(x => x.id === id)?.sheetData?.niveau_de_stress, { id: c.personnage });
    expect(await lireStress()).toBe(5);
    await expect(panneau.getByRole('button', { name: 'Appliquer la contagion de Figé' })).toHaveCount(0);
    await panneau.getByRole('button', { name: 'Round et action résolus' }).click();
    expect(await lireStress()).toBe(5);
    await panneau.getByRole('button', { name: 'Demander un test de Panique' }).click();
    // Stress 5 + un dé de 1 = 6 ; précédent terminé, donc pas de cumul.
    await f.evaluate(() => { const w = window as unknown as { hasardAlien?: () => number }; w.hasardAlien = Math.random; Math.random = () => 0; });
    try { await panneau.getByRole('button', { name: 'Résoudre cette Panique' }).click(); }
    finally { await f.evaluate(() => { const w = window as unknown as { hasardAlien?: () => number }; if (w.hasardAlien) Math.random = w.hasardAlien; }); }
    await expect(panneau.getByRole('button', { name: 'Résoudre cette Panique' })).toHaveCount(0);
    await photographierLePanneau(panneau, 'jeu-alien-suivi-panique');
}

/** Torg : les Lois du cosm courant, et une horde de sbires sur la carte d'un adversaire. */
async function scenesDeTorg(c: ContexteDeScene): Promise<void> {
    const pilote = c.pilote.gameDriver as { torg?: unknown; cosms?: { id: string }[]; combat?: { dommages?: { mecanique?: string } } };
    const f = gmos.fenetre;
    if (pilote.cosms?.length) {
        await f.evaluate(({ campagne, cosm }) => {
            const s = (window as unknown as Fenetre).useSessionOSStore;
            s.setState(st => ({ campaigns: st.campaigns.map(x => x.id === campagne ? { ...x, cosmsParDefaut: [cosm] } : x) }));
        }, { campagne: c.campagne, cosm: pilote.cosms[0].id });
    }
    const avecHorde = pilote.combat?.dommages?.mecanique === 'torg';
    if (avecHorde) {
        await f.evaluate(() => {
            const combat = (window as unknown as Fenetre).useCombatStore.getState();
            const fiche = { esprit: 7, resistance: 9 };
            const adversaire = combat.combatants.find(x => !x.isPlayer);
            // Une Esprit et une Résistance pour la horde : un sbire sans fiche les dirait à zéro.
            if (adversaire) combat.updateCombatant(adversaire.id, { sheetData: { ...(adversaire.sheetData ?? {}), ...fiche } });
            else combat.addCombatant({ name: 'Gospog', init: 0, isPlayer: false, faction: 'enemy', statuses: [], sheetData: fiche });
        });
    }
    await vue(c.campagne, 'cockpit');
    await ouvrirLeModule(gmos, 'Combat-OS');
    if (pilote.cosms?.length) {
        const lois = f.locator('[data-lois-du-cosm]').first();
        await expect(lois).toBeVisible({ timeout: 15_000 });
        await photographier(lois, 'jeu-torg-lois-du-cosm');
    }
    if (avecHorde) {
        const carte = f.locator('[data-combattant]').filter({ hasText: 'Gospog' }).first();
        await expect(carte).toBeVisible({ timeout: 15_000 });
        await carte.getByRole('button', { name: /En horde/ }).click();
        await carte.getByRole('button', { name: 'Former la horde', exact: true }).click();
        await expect(carte.locator('[data-horde]')).toBeVisible();
        await carte.getByRole('button', { name: 'Coup sur la horde', exact: true }).click();
        await photographier(carte, 'jeu-torg-horde');

        // La capacité « Sbires » : sur un vilain qui n'est pas lui-même un sbire.
        await f.evaluate(() => {
            (window as unknown as Fenetre).useCombatStore.getState().addCombatant({
                name: 'Mobius', init: 0, isPlayer: false, faction: 'enemy', statuses: [],
                sheetData: { esprit: 10, realite: 3, torg_capacites_sbires: true },
            } as never);
            (window as unknown as Fenetre).useCombatStore.getState().addCombatant({
                name: 'Laquais proche', init: 0, isPlayer: false, faction: 'enemy', statuses: [], sheetData: { esprit: 7, resistance: 8 },
                healthSystem: { type: 'boxes', state: 'healthy', data: { boxes: [{ label: 'Vaincu', filled: false }] } },
            } as never);
        });
        const vilain = f.locator('[data-combattant]').filter({ hasText: 'Mobius' }).first();
        if (pilote.torg) {
            await expect(vilain.locator('[data-sbires]')).toBeVisible({ timeout: 15_000 });
            const sbires = vilain.locator('[data-sbires]');
            await sbires.getByLabel('Sbire qui reçoit le coup').selectOption({ label: 'Laquais proche' });
            await sbires.getByLabel(/Le meneur confirme/).check();
            await sbires.getByRole('button', { name: /Sbires · Réalité/ }).click();
            await photographier(vilain, 'jeu-torg-sbires');
        }
    }

    // Les Atouts qui touchent aux cartes, sous les gestes du Paquet du Destin.
    // Le Paquet du Destin du jeu, s'il est chargé dans Deck-OS.
    if (!pilote.torg) return;
    await vue(c.campagne, 'deck-player');
    const destin = f.getByRole('button', { name: /Paquet du Destin/i }).first();
    if (!(await destin.isVisible().catch(() => false))) return;
    await destin.click();
    const atouts = f.locator('[data-atouts-du-destin]');
    await expect(atouts).toBeVisible({ timeout: 15_000 });
    await atouts.getByLabel(/Début d’un combat/).check();
    await atouts.getByRole('button', { name: /Occultiste · Sciences humaines/ }).click();
    await photographier(f.locator('[data-gestes-du-destin]'), 'jeu-torg-atouts');
}

/** Blade Runner : la protection, Brisé par les dégâts et par le stress, sur la carte. */
async function scenesDeBladeRunner(c: ContexteDeScene): Promise<void> {
    const pilote = c.pilote.gameDriver as { combat?: { horsJeu?: unknown; protection?: unknown }; jet?: { stressSubi?: unknown; bladeRunner?: unknown; forcer?: { relancerUneReussite?: boolean } } };
    if (pilote.jet?.bladeRunner) await scenesDuPiloteFiniBR(c);
    // Relancer un D10 à une seule réussite, au forçage.
    if (pilote.jet?.forcer?.relancerUneReussite) {
        const panneau = await jeterJusqua(c, ['vigueur', 'corpsACorps'], p => p.locator('[data-relancer-aussi]'));
        await panneau.locator('[data-relancer-aussi] input[type="checkbox"]').first().check();
        await photographierLePanneau(panneau, 'jeu-blade-runner-relance');
    }
    // Le stress encaissé, avant toute chute.
    if (pilote.jet?.stressSubi) {
        await ecrireLaFiche(c, { sangFroid: 6 });
        const carte = await entrerEnCombat(c);
        await carte.getByLabel('Facteur de stress').selectOption('3');
        await carte.getByRole('button', { name: 'Encaisser', exact: true }).click();
        await gmos.fenetre.waitForTimeout(500);
        await photographier(carte, 'jeu-blade-runner-stress');
    }
    if (!pilote.combat?.horsJeu && !pilote.combat?.protection) return;
    await ecrireLaFiche(c, { sangFroid: 0 });
    const carte = await entrerEnCombat(c, 30);
    if (pilote.combat?.horsJeu) {
        await carte.getByLabel('Table').selectOption({ label: 'Perforant' });
        await carte.getByLabel('Dé de critique').selectOption({ label: 'D8' });
        await carte.getByRole('button', { name: 'Blessure critique', exact: true }).click();
        await expect(carte.getByRole('button', { name: 'Encore une blessure critique', exact: true })).toBeVisible({ timeout: 15_000 });
    }
    const stress = carte.getByRole('button', { name: "Lancer l'effet critique", exact: true });
    if (await stress.count()) {
        await stress.click();
        await expect(stress).toHaveCount(0, { timeout: 15_000 });
    }
    await photographier(carte, 'jeu-blade-runner-brise');
}
