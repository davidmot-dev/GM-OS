import { test, expect, chromium, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, ongletDeLaFiche, presenterLaTablette, type GmOsLance } from './lancerGmOs';
import { jouerAuPoste, jouerSurLaTablette, type OutilsDeRecette, type SurUneTablette } from './casDuSecondChantierWarhammer';
import { PORT_FICHES_PAR_DEFAUT } from '../electron/portsDeGmOs';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useDiceStore } from '../src/stores/useDiceStore';
import type { useCombatStore } from '../src/modules/combat/useCombatStore';

/**
 * **« Le Pont des quittances » joué dans GM-OS** — 31/12/2026. David : « j'ai créé une campagne de test pour
 * Warhammer, peux-tu vérifier que tout se comporte correctement ».
 *
 * La campagne est celle de Codex (registre § 388), préparée sans jamais avoir été ouverte dans l'application.
 * Ici : le vrai pilote et la vraie archive, importés à côté d'une campagne sentinelle ; les cas du cahier
 * joués au panneau, au combat, sur la fiche HTML et sur une tablette ; puis un vrai redémarrage. **Un cas qui
 * échoue n'arrête pas les autres** : chacun s'écrit dans `verification-electron.json`.
 *
 * Deux lots depuis le 01/01/2027 (registre § 389, T16) : celui du 31/12 avec le pilote **2.0.0**, qui doit marcher comme
 * avant (C37), et sa révision avec le **2.2.0**, qui joue en plus les ateliers 13 à 20 (`casDuSecondChantierWarhammer.ts`).
 *
 *   npm run build
 *   npx playwright test e2e/campagneDeRecetteWarhammer.spec.ts --reporter=list            (les deux)
 *   npx playwright test e2e/campagneDeRecetteWarhammer.spec.ts --reporter=list -g 2.2.0   (un seul)
 */
type Fenetre = { useSessionOSStore: typeof useSessionOSStore; useDiceStore: typeof useDiceStore; useCombatStore: typeof useCombatStore };
const ARCHIVE = '01-Warhammer-Le-Pont-des-quittances.gmos';
const SECRET = 'SECRET_MJ_WH_QUITTANCES';

interface Lot { jour: string; version: string; pj: number; scenes: number; rencontres: number; images: number; secondChantier: boolean }
const LOTS: Lot[] = [
    { jour: '20261231', version: '2.0.0', pj: 6, scenes: 48, rencontres: 5, images: 43, secondChantier: false },
    { jour: '20270101', version: '2.2.0', pj: 9, scenes: 56, rencontres: 9, images: 46, secondChantier: true },
];

interface Constat { id: string; reussi: boolean; observe: string }

for (const lot of LOTS) test(`Warhammer ${lot.version} : la campagne importée, jouée et rouverte`, () => jouerLeLot(lot));

async function jouerLeLot(lot: Lot): Promise<void> {
    const LOT = path.resolve('output/campagnes-tests/warhammer', `le-pont-des-quittances-${lot.jour}`);
    const PILOTE = path.resolve(`Export Dirvers/corriges/Warhammer-${lot.version}.gmos-driver`);
    const SORTIE = path.join(LOT, 'captures-electron');
    const P = `recette-wh-pont-${lot.jour}-`, C = `${P}campagne-complete`;
    const JET = `${P}pj-jet`, COMBAT = `${P}pj-combat`, RESERVES = `${P}pj-reserves`, HEDWIG = `${P}pj-hedwig`, CIBLE = `${P}pnj-recette`;
    const constats: Constat[] = [];
    test.skip(!fs.existsSync(path.join(LOT, ARCHIVE)) || !fs.existsSync(PILOTE), 'la campagne ou le pilote manquent : ils vivent hors de git');
    test.setTimeout(900_000);
    fs.mkdirSync(SORTIE, { recursive: true });
    const preparerLeProfil = (profil: string) => {
        fs.mkdirSync(path.join(profil, 'corpus/fiches'), { recursive: true });
        fs.copyFileSync('docs/fiches/Character_Sheet_Manager.html', path.join(profil, 'corpus/fiches/Character_Sheet_Manager.html'));
        for (const d of ['theme', 'fiche', 'sorts']) fs.cpSync(path.resolve('docs/systems/warhammer', d), path.join(profil, 'corpus/systems/warhammer', d), { recursive: true });
    };
    let g: GmOsLance = await lancerGmOs({ preparerLeProfil });
    let f = g.fenetre;
    const profil = g.profil;
    const erreurs: string[] = [];
    const surveiller = (p: Page, ou: string) => p.on('pageerror', e => erreurs.push(`${ou} : ${e.message}`));

    /** Un cas du cahier : son échec se consigne, les suivants continuent. */
    const cas = async (id: string, jouer: () => Promise<string | void>) => {
        const debut = Date.now();
        try {
            const observe = await jouer();
            constats.push({ id, reussi: true, observe: observe ?? '' });
            console.info(`  ✓ ${id} ${observe ?? ''} (${Date.now() - debut} ms)`);
        } catch (e) {
            const message = String((e as Error).message ?? e).replace(new RegExp(String.fromCharCode(27) + "\\[[0-9;]*m", "g"), '').split('\n').filter(Boolean).slice(0, 6).join(' | ');
            constats.push({ id, reussi: false, observe: message });
            console.info(`  ✗ ${id} ${message}`);
            await f.screenshot({ path: path.join(SORTIE, `echec-${id}.jpg`), type: 'jpeg', quality: 80 }).catch(() => undefined);
        }
    };
    const photo = (p: Page, nom: string) => p.screenshot({ path: path.join(SORTIE, `${nom}.jpg`), type: 'jpeg', quality: 85, animations: 'disabled' });

    const fiche = (id: string) => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().players
        .flatMap(p => p.characters).find(c => c.id === id)!, id);
    const valeur = async (id: string, champ: string) => (await fiche(id)).sheetData![champ];
    const ecrire = (id: string, maj: Record<string, unknown>) => f.evaluate(({ id, maj }) => {
        const s = (window as unknown as Fenetre).useSessionOSStore.getState();
        const p = s.players.find(p => p.characters.some(c => c.id === id))!, c = p.characters.find(c => c.id === id)!;
        s.updateCharacter(p.id, id, { sheetData: { ...c.sheetData, ...maj } as never });
    }, { id, maj });
    const cible = (maj?: Record<string, unknown>) => f.evaluate(({ id, maj }) => {
        const s = (window as unknown as Fenetre).useSessionOSStore;
        for (const [k, v] of Object.entries(maj ?? {})) s.getState().updateEntitySheetData(id, k, v as never);
        return s.getState().entities.find(e => e.id === id)!.sheetData!;
    }, { id: CIBLE, maj });
    const plateau = () => f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().combatants
        .map(c => ({ id: c.id, nom: c.name, init: c.init, hp: c.hp, avantage: c.warhammer?.avantage ?? 0, etats: c.statuses.map(s => s.name) })));
    const journal = () => f.evaluate(() => (window as unknown as Fenetre).useDiceStore.getState().history.map(h => `${h.title} § ${h.totalDisplay ?? ''}`));

    const panneau = () => f.locator('[data-panneau-de-jet]').first();
    /** L'onglet du Test de ce personnage, réglages remis à neuf : on repasse par un autre PJ. */
    const ouvrir = async (id: string, onglet = 'Lancer un test') => {
        await f.keyboard.press('Escape');
        await ouvrirLeModule(g, 'Tableau de Bord');
        for (const cle of [HEDWIG, id]) {
            await f.evaluate(id => {
                const s = (window as unknown as Fenetre).useSessionOSStore.getState();
                s.setSelectedPlayer(s.players.find(p => p.characters.some(c => c.id === id))!.id);
                s.setSelectedCharacter(id); s.setCurrentView('players');
            }, cle);
            await f.waitForTimeout(150);
        }
        await ongletDeLaFiche(f, onglet);
    };
    const choisir = (champ: string) => panneau().locator('select').first().selectOption(champ);
    const score = () => panneau().locator('[data-score-warhammer]').innerText();
    const aNePasDepasser = async () => (await panneau().locator('[data-valeur-warhammer]').innerText()).replace(/\s+/g, ' ');
    // Depuis le pilote 2.1.0, la carte Corruption a son propre « Dé déjà lancé » : celui du Test est dans « Préparer ».
    const lancer = async (de: number) => {
        await panneau().getByRole('region', { name: 'Préparer' }).getByLabel(/Dé déjà lancé/).fill(String(de));
        await panneau().getByRole('button', { name: 'Lancer', exact: true }).click();
    };
    const resultat = async () => (await panneau().locator('[data-resultat-warhammer]').innerText()).replace(/\s+/g, ' ');
    const difficulte = (nom: string) => panneau().getByRole('group', { name: 'Difficulté' }).getByRole('button', { name: new RegExp(`^${nom}`) }).click();
    /** Oppose à la valeur nue `contre`, les deux dés saisis. */
    const opposer = async (de: number, contre: number, son: number) => {
        await panneau().getByLabel(/Test opposé à|Cible du tir|auteur du Contre-sort/).selectOption({ label: 'Un autre (saisir sa valeur)' });
        await panneau().getByLabel(/^Sa valeur, sans modificateur|^Sa Langue \(Magick\)/).fill(String(contre));
        await lancer(de);
        await panneau().getByRole('button', { name: 'Saisir le dé' }).click();
        await panneau().getByLabel(/^Dé de /).fill(String(son));
        await panneau().getByRole('button', { name: 'Poser' }).click();
        return (await panneau().locator('[data-issue-warhammer]').innerText()).replace(/\s+/g, ' ');
    };
    /** Le coup de COMBAT contre l'opposant du lot, sur le plateau. */
    const frapper = async (de: number, son: number, arme?: string) => {
        await choisir('corps_a_corps_base');
        await panneau().getByLabel('Test opposé à').selectOption({ label: '[RECETTE] Opposant humain' });
        await panneau().getByLabel('Son Test').selectOption('corps_a_corps_base');
        if (arme) await panneau().getByLabel('Arme du Test').selectOption(arme);
        await lancer(de);
        await panneau().getByRole('button', { name: 'Saisir le dé' }).click();
        await panneau().getByLabel(/^Dé de /).fill(String(son));
        await panneau().getByRole('button', { name: 'Poser' }).click();
    };
    const suite = async () => (await panneau().locator('[data-suite-warhammer]').innerText()).replace(/\s+/g, ' ');
    const compte = async () => (await panneau().locator('[data-calcul-warhammer]').innerText()).replace(/\s+/g, ' ');
    const poserLePlateau = async (avantages: [number, number] = [0, 0]) => {
        await cible({ points_blessure: 12, endurance: 34, bras_droit: 1, corps: 2 });
        await ecrire(COMBAT, { points_blessure: 12, capacite_combat: 45, corps_a_corps_base: 10 });
        await f.evaluate(({ avantages, pj, pnj }) => {
            // Les Blessures d'un PNJ de la Galerie vivent aussi hors de sa fiche : l'essai remet les deux.
            (window as unknown as Fenetre).useSessionOSStore.setState(e => ({ entities: e.entities.map(x => x.id === pnj
                ? { ...x, hp: 12, maxHp: 12, status: 'alive', healthSystem: { type: 'hp', data: { current: 12, max: 12 }, state: 'healthy', badges: [] } } : x) } as never));
            const c = (window as unknown as Fenetre).useCombatStore.getState();
            c.clearCombatants();
            c.addCombatant({ name: '[RECETTE] COMBAT', init: 42, statuses: [], faction: 'player', isPlayer: true, sourcePlayerId: pj, hp: 12, hpMax: 12 } as never);
            c.addCombatant({ name: '[RECETTE] Opposant humain', init: 30, statuses: [], faction: 'enemy', isPlayer: false, sourceEntityId: pnj, hp: 12, hpMax: 12 } as never);
            const [a, b] = (window as unknown as Fenetre).useCombatStore.getState().combatants;
            if (avantages[0]) c.reglerLAvantage(a.id, avantages[0]);
            if (avantages[1]) c.reglerLAvantage(b.id, avantages[1]);
        }, { avantages, pj: COMBAT, pnj: CIBLE });
    };

    try {
        await attendreLHydratation(g);
        surveiller(f, 'poste');
        const w = await g.application.browserWindow(f);
        await w.evaluate(w => { w.unmaximize(); w.setContentSize(1440, 1400); w.webContents.setAudioMuted(true); });
        await expect(f.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 15_000 });
        await ouvrirLeModule(g, 'Tableau de Bord');

        // ── L'import, à côté d'une campagne et d'anciens personnages ──
        const anciens = ['Thomas D.', 'Marie C.', 'Lucas R.'].map((realName, i) => ({ id: `p-${i + 1}`, realName, isOnline: false,
            avatarUrl: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><text x="10" y="28">${i + 1}</text></svg>`)}`,
            characters: [{ id: `sentinelle-pj-${i}`, name: `Ancien PJ ${i}`, campaignId: 'sentinelle', templateId: 'generic', hp: 7, maxHp: 10, sheetData: { note: 'À CONSERVER' } }] }));
        await f.evaluate(players => (window as unknown as Fenetre).useSessionOSStore.setState({ campaigns: [{ id: 'sentinelle', name: 'SENTINELLE', system: 'generic', activeLocationIds: [] }],
            players: players as never, entities: [], sessions: [], actes: [], scenes: [], atlasMaps: [], clues: [], rencontres: [], wikiEntries: [], timelineEvents: [], activeCampaignId: null,
            customGameDrivers: [], customSheetTemplates: [], currentView: 'library' } as never), anciens);
        const importer = async (fichier: string) => {
            await g.application.evaluate(({ dialog }, cible) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [cible] }); }, fichier);
            await f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.getState().setCurrentView('library'));
            await f.getByRole('button', { name: /Importer un bundle Nexus/i }).click();
        };
        await importer(PILOTE);
        await expect(f.locator('#nexus-bilan-fermer')).toBeVisible({ timeout: 60_000 });
        await f.locator('#nexus-bilan-fermer').click();
        await importer(path.join(LOT, ARCHIVE));
        await f.locator('#nexus-import-tel-quel').waitFor({ timeout: 60_000 });
        await photo(f, '01-import');
        await f.locator('#nexus-import-tel-quel').click();
        await expect.poll(() => f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.getState().activeCampaignId), { timeout: 60_000 }).toBe(C);
        if (await f.locator('#nexus-bilan-fermer').isVisible()) await f.locator('#nexus-bilan-fermer').click();

        const lesAnciens = () => f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.getState().players
            .map(p => [p.id, p.avatarUrl, p.characters.filter(c => c.campaignId === 'sentinelle').map(c => [c.id, c.hp])]));
        const attendus = anciens.map(p => [p.id, p.avatarUrl, p.characters.map(c => [c.id, c.hp])]);
        await cas('IMP-01', async () => {
            const n = await f.evaluate(id => {
                const s = (window as unknown as Fenetre).useSessionOSStore.getState(), de = (l: { campaignId?: string }[]) => l.filter(x => x.campaignId === id).length;
                return { campagnes: s.campaigns.length, joueurs: s.players.length, pj: de(s.players.flatMap(p => p.characters)), pnj: de(s.entities), scenes: de(s.scenes), seances: de(s.sessions), actes: de(s.actes), lieux: de(s.atlasMaps), indices: de(s.clues), rencontres: de(s.rencontres) };
            }, C);
            expect(n).toEqual({ campagnes: 2, joueurs: 3, pj: lot.pj, pnj: n.pnj, scenes: lot.scenes, seances: 12, actes: 5, lieux: 10, indices: 26, rencontres: lot.rencontres });
            expect(await lesAnciens()).toEqual(attendus);
            return JSON.stringify(n);
        });
        await cas('IMP-02', async () => {
            const d = await f.evaluate(() => { const s = (window as unknown as Fenetre).useSessionOSStore.getState(); return [s.customGameDrivers.map(d => [d.id, d.version]), s.customSheetTemplates.map(t => t.id)]; });
            expect(d).toEqual([[['custom-1798673679997', lot.version]], ['tpl-1798673679998']]);
        });
        await cas('IMP-05', async () => {
            // Chaque média de l'archive se décode dans la fenêtre, depuis l'adresse que l'import a écrite.
            const morts = await f.evaluate(async id => {
                const s = (window as unknown as Fenetre).useSessionOSStore.getState();
                const adresses = [s.campaigns.find(c => c.id === id)!.wallpaperUrl, ...s.atlasMaps.filter(a => a.campaignId === id).map(a => a.fileUrl),
                    ...s.clues.filter(c => c.campaignId === id).map(c => c.mediaUrl), ...s.players.flatMap(p => p.characters).filter(c => c.campaignId === id).map(c => c.portraitUrl)] as string[];
                // Les médias importés vivent en base sous leur identifiant « m-… » : chacun s'y relit et se décode.
                const bases = await indexedDB.databases(), blobs = new Map<string, Blob>();
                for (const { name } of bases) {
                    const base = await new Promise<IDBDatabase>((ok, non) => { const r = indexedDB.open(name!); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
                    for (const magasin of base.objectStoreNames) {
                        const tout = await new Promise<unknown[]>((ok, non) => { const r = base.transaction(magasin).objectStore(magasin).getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
                        for (const x of tout as Record<string, unknown>[]) { const b = x && typeof x === 'object' ? Object.values(x).find(v => v instanceof Blob) : undefined; if (b && typeof x.id === 'string') blobs.set(x.id, b as Blob); }
                    }
                    base.close();
                }
                const lus = await Promise.all(adresses.map(a => new Promise<string | null>(fin => { const b = blobs.get(a); if (!b) return fin(`introuvable ${a}`); const i = new Image(); i.onload = () => fin(i.naturalWidth ? null : `vide ${a}`); i.onerror = () => fin(`illisible ${a}`); i.src = URL.createObjectURL(b); })));
                return { nombre: adresses.length, morts: lus.filter(Boolean) };
            }, C);
            expect(morts.morts).toEqual([]);
            expect(morts.nombre).toBe(lot.images);
            return `${morts.nombre} images lues`;
        });

        // ── La Trame et une séance ──
        await cas('IMP-03', async () => {
            await f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.getState().setCurrentView('trame'));
            await expect(f.getByText('ATELIERS DE RECETTE — hors fiction', { exact: true }).first()).toBeVisible();
            await photo(f, '02-trame');
        });
        await cas('SCENE-1', async () => {
            await f.evaluate(({ id, scene }) => {
                const s = (window as unknown as Fenetre).useSessionOSStore;
                s.setState(e => ({ sessions: e.sessions.map(x => x.campaignId === id && x.number === 1 ? { ...x, status: 'active', sessionEntityIds: [...x.sessionEntityIds!, ...e.players.flatMap(p => p.characters).filter(c => c.campaignId === id && c.name.startsWith('[RECETTE]')).map(c => c.id)] } : x) } as never));
                s.getState().ouvrirLaScene(scene);
            }, { id: C, scene: `${P}scene-01-1` });
            await expect(f.getByText(/S01\.1/).first()).toBeVisible();
            await photo(f, '03-scene');
        });

        // ── 01 et 02 : Tests, difficultés, DR ──
        await cas('JET-01', async () => {
            // Le Journal n'écrit que pendant une séance démarrée.
            await f.evaluate(() => (window as unknown as { useJournalStore: { getState(): { startJournal(campagne: { id: string; nom: string }, nom: string): void } } }).useJournalStore.getState().startJournal({ id: 'recette', nom: 'Recette' }, 'Séance 1'));
            await ouvrir(JET); await choisir('charme');
            expect(await score()).toBe('Sociabilité 41 + 5 Augmentations = 46');
            expect(await aNePasDepasser()).toContain('46');
            await lancer(30);
            await expect(panneau().locator('[data-resultat-warhammer]')).toBeVisible();
            // Un jet du poste s'écrit au Journal de Jeu ; l'historique de Dice-OS ne reçoit que ceux des tablettes.
            const ecrit = () => f.evaluate(() => JSON.stringify((window as unknown as { useJournalStore: { getState(): unknown } }).useJournalStore.getState())
                .match(/"title":"Jet : Charme[^"]*","content":"[^"]*"/)?.[0] ?? '');
            await expect.poll(ecrit).toMatch(/30 contre 46/);
            return await ecrit();
        });
        await cas('JET-02', async () => { await choisir('athletisme'); expect(await score()).toMatch(/^Agilité 40 \+ 0 Augmentation = 40$/); });
        const proposes = () => panneau().locator('select').first().locator('option').evaluateAll(o => o.map(x => (x as HTMLOptionElement).value));
        await cas('JET-03', async () => {
            expect(await proposes()).not.toContain('competence_libre_2');
            await ecrire(JET, { competence_libre_2: 1 });
            await expect.poll(proposes).toContain('competence_libre_2');
            await choisir('competence_libre_2');
            expect(await score()).toContain('= 47');
            await ecrire(JET, { competence_libre_2: 0 });
        });
        await cas('JET-04', async () => { await ouvrir(JET); await choisir('competence_libre_1'); expect(await score()).toBe('Capacité de Tir 42 + 5 Augmentations = 47'); });
        await cas('JET-05', async () => {
            // Le cahier écrit « Art du receveur » : Art est une Compétence du livre, GM-OS la lit sur la Dextérité (Métier aussi).
            await ecrire(JET, { competence_libre_3_nom: 'Art du receveur', competence_libre_3: 2 });
            await ouvrir(JET); await choisir('competence_libre_3'); const art = await score();
            await ecrire(JET, { competence_libre_3_nom: 'Quittancement', competence_libre_3: 2 });
            await expect(panneau().locator('option[value="competence_libre_3"]').first()).toContainText('Quittancement');
            await choisir('competence_libre_3'); await photo(f, 'jet-05-sans-code');
            await expect(panneau().getByRole('button', { name: 'Lancer', exact: true })).toBeDisabled();
            await expect(f.locator('body')).toContainText('écrire sa Caractéristique sur la ligne');
            await ecrire(JET, { competence_libre_3_caracteristique: 'Int' });
            await expect(panneau().locator('[data-score-warhammer]')).toContainText('= 48');
            await ecrire(JET, { competence_libre_3_nom: '', competence_libre_3: 0, competence_libre_3_caracteristique: '' });
            return `« Art du receveur » se lit : ${art}`;
        });
        await cas('JET-06', async () => {
            await ouvrir(JET); await choisir('capacite_combat');
            await lancer(45); const a = await resultat(); expect(a).toContain('DR 0 Succès Minime');
            await lancer(46); const b = await resultat(); expect(b).toContain('DR 0 Échec Minime');
        });
        await cas('JET-07', async () => {
            await ecrire(JET, { capacite_combat: 1 }); await ouvrir(JET); await choisir('capacite_combat');
            await lancer(5); expect(await resultat()).toMatch(/DR \+1 .*réussit toujours/);
            await ecrire(JET, { capacite_combat: 120 });
            await expect(panneau().locator('[data-valeur-warhammer]')).toContainText('120');
            for (const de of [96, 100]) { await lancer(de); expect(await resultat()).toMatch(/DR −1 .*échoue toujours/); }
            await ecrire(JET, { capacite_combat: 45 });
        });
        await cas('DR-01', async () => {
            await ouvrir(JET); await choisir('capacite_combat');
            await lancer(21); expect(await resultat()).toContain('DR +2 Succès');
            await lancer(81); expect(await resultat()).toContain('DR −4 Échec Impressionnant');
        });
        await cas('DR-02', async () => {
            await difficulte('Très Facile'); await difficulte('Facile'); expect(await aNePasDepasser()).toContain('= 105');
            await difficulte('Intermédiaire'); await difficulte('Difficile'); await difficulte('Très Difficile'); expect(await aNePasDepasser()).toContain('= 15');
            await difficulte('Intermédiaire');
        });
        await cas('DR-03', async () => {
            await ouvrir(JET); await choisir('force');
            for (let i = 0; i < 4; i++) await panneau().getByRole('button', { name: 'Soutien : plus' }).click();
            expect(await aNePasDepasser()).toContain('= 65');
        });
        await cas('DR-04', async () => {
            await poserLePlateau([2, 0]); await ouvrir(COMBAT);
            await choisir('ramer'); expect(await aNePasDepasser()).toMatch(/^35 /);
            await choisir('corps_a_corps_base'); expect(await aNePasDepasser()).toContain('= 75');
        });

        // ── 03 : l'opposition ──
        await f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().clearCombatants());
        await cas('OPP-01', async () => { await ouvrir(COMBAT); await choisir('corps_a_corps_base'); const i = await opposer(23, 40, 64); expect(i).toContain("[RECETTE] COMBAT l'emporte"); expect(i).toContain('DR final 5'); return i; });
        await cas('OPP-02', async () => { const i = await opposer(35, 45, 25); expect(i).toContain("[RECETTE] COMBAT l'emporte"); expect(i).toContain('la plus haute valeur départage, 55 contre 45'); return i; });
        await cas('OPP-03', async () => {
            await ecrire(COMBAT, { corps_a_corps_base: 0 }); await ouvrir(COMBAT); await choisir('corps_a_corps_base');
            const i = await opposer(25, 45, 25); expect(i).toContain('Égalité parfaite'); await ecrire(COMBAT, { corps_a_corps_base: 10 }); return i;
        });
        await cas('OPP-04', async () => { await ouvrir(COMBAT); await choisir('corps_a_corps_base'); const i = await opposer(76, 40, 85); expect(i).toContain("[RECETTE] COMBAT l'emporte"); expect(i).toContain('DR final 2'); return i; });
        await cas('OPP-05', async () => {
            await opposer(22, 40, 64);
            await panneau().getByRole('button', { name: 'Tirer la Blessure critique' }).click();
            const tirage = panneau().locator('[data-tirage-warhammer] [role="status"]').first();
            await expect(tirage).toBeVisible(); const critique = await tirage.innerText();
            await opposer(99, 40, 21);
            await panneau().getByRole('button', { name: 'Tirer un Oups !' }).click();
            await expect(tirage).toBeVisible();
            return `${critique.slice(0, 90)} / ${(await tirage.innerText()).slice(0, 90)}`;
        });
        await cas('OPP-06', async () => {
            const i = await opposer(66, 40, 99); expect(i).toContain("[RECETTE] COMBAT l'emporte");
            await expect(panneau().locator('[data-tirage-warhammer]')).toHaveCount(2); return i;
        });

        // ── 04 : le coup ──
        await cas('RENCONTRE', async () => {
            await f.evaluate(scene => { const s = (window as unknown as Fenetre).useSessionOSStore.getState(); s.ouvrirLaScene(scene); }, `${P}atelier-coup`);
            await f.keyboard.press('Escape');
            await ouvrirLeModule(g, 'Combat-OS');
            await f.getByRole('button', { name: 'Rencontres préparées' }).click();
            await photo(f, '04-choisir-la-rencontre');
            await f.getByRole('button', { name: /^Invoquer$/ }).first().click();
            const choix = f.getByRole('button', { name: /^Invoquer$/ }).last();
            await choix.click();
            await expect.poll(async () => (await plateau()).map(c => c.nom).join(' ')).toContain('[RECETTE] Opposant humain');
            await photo(f, '04-rencontre');
            const p = await plateau(); expect(p.find(c => c.nom.includes('Opposant'))!.hp).toBe(12); return JSON.stringify(p);
        });
        await cas('COUP-01', async () => {
            await poserLePlateau(); await ouvrir(COMBAT); await frapper(23, 64);
            await expect(panneau().locator('[data-zone-warhammer]')).toHaveText('Bras droit');
            expect(await suite()).toContain('12 → 4'); const c = await compte();
            expect((await cible()).points_blessure).toBe(12);
            await panneau().getByRole('button', { name: 'Porter le coup' }).click();
            await expect(panneau().getByText('Le coup est porté.')).toBeVisible();
            expect((await cible()).points_blessure).toBe(4);
            expect((await plateau()).map(c => [c.hp, c.avantage])).toEqual([[12, 1], [4, 0]]);
            await photo(f, '05-coup'); return c;
        });
        await cas('COUP-02', async () => { await expect(panneau().getByRole('button', { name: 'Porter le coup' })).toHaveCount(0); expect((await cible()).points_blessure).toBe(4); });
        await cas('COUP-03', async () => {
            await poserLePlateau(); await ouvrir(COMBAT); await frapper(23, 64);
            await panneau().getByLabel('Changer la zone').selectOption('corps'); expect(await suite()).toContain('12 → 5'); expect((await cible()).points_blessure).toBe(12);
        });
        await cas('COUP-04', async () => {
            await cible({ corps: 9 }); await expect(panneau().locator('[data-calcul-warhammer]')).toContainText('au moins 1'); expect(await suite()).toContain('12 → 11'); await cible({ corps: 2 });
        });
        await cas('COUP-05', async () => {
            await poserLePlateau(); await cible({ points_blessure: 4 }); await ouvrir(COMBAT); await frapper(23, 64);
            await panneau().getByRole('button', { name: 'Porter le coup' }).click();
            await expect(panneau().getByText('Le coup est porté.')).toBeVisible();
            const [, o] = await plateau(); expect(o.hp).toBe(0); expect(o.etats).toContain('À Terre');
            expect((await cible()).points_blessure).toBe(0);
            const statut = await f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().entities.find(e => e.id === id)!.status, CIBLE);
            await panneau().getByRole('button', { name: 'Tirer la Blessure critique' }).click();
            await expect(panneau().locator('[data-tirage-warhammer] [role="status"]')).toBeVisible();
            expect(statut).not.toBe('dead');
            return `statut ${statut}`;
        });

        // ── 05 et 06 : les armes, l'Avantage, le Round ──
        await cas('ARME-02', async () => {
            await poserLePlateau(); await ouvrir(COMBAT); await choisir('corps_a_corps_base');
            await panneau().getByLabel('Arme du Test').selectOption('Épée précise');
            const v = await aNePasDepasser(); expect(v).toContain('+ 10 (Épée précise, Précise) = 65');
            await ecrire(COMBAT, { arme_2_atouts: 'Imprécise' });
            await expect(panneau().locator('[data-effets-de-l-arme]')).toHaveText('Imprécise : −1 DR');
            await ecrire(COMBAT, { arme_2_atouts: 'Précise' });
            return `Précise vaut +10 au Test, pas +1 DR : ${v}`;
        });
        await cas('ARME-01', async () => {
            await poserLePlateau(); await ouvrir(COMBAT); await frapper(23, 64, 'Épée de travail');
            const avant = await suite();
            await panneau().locator('[data-coup-warhammer]').getByRole('combobox', { name: /^Arme/ }).selectOption({ index: 1 });
            const apres = await suite(); expect(avant).toContain('12 → 4'); expect(apres).toContain('12 → 3');
            await expect(panneau().locator('[data-camp-warhammer]').first()).toContainText('23'); return `${avant} / ${apres}`;
        });
        await cas('ARME-03', async () => {
            const lus: string[] = [];
            for (const atout of ['Dévastatrice', 'Percutante', 'Dommages', 'Impact']) {
                await ecrire(COMBAT, { arme_2_atouts: atout }); await poserLePlateau(); await ouvrir(COMBAT); await frapper(28, 41, 'Épée précise');
                lus.push(`${atout} : ${await suite()}${await panneau().locator('[data-atouts-a-la-main]').count() ? ' (à la main)' : ''}`);
            }
            await ecrire(COMBAT, { arme_2_atouts: 'Précise' });
            expect(lus[0]).toContain('12 → 0'); expect(lus[2]).toContain('à la main'); return lus.join(' ; ');
        });
        await cas('ARME-04', async () => {
            await ecrire(COMBAT, { arme_2_atouts: 'Perforante' }); await poserLePlateau(); await ouvrir(COMBAT); await frapper(23, 64, 'Épée précise');
            await panneau().getByLabel('Changer la zone').selectOption('corps'); const metal = await suite();
            await panneau().getByRole('button', { name: 'PA sans métal : plus' }).click(); await panneau().getByRole('button', { name: 'PA sans métal : plus' }).click();
            const cuir = await suite(); expect(metal).toContain('12 → 4'); expect(cuir).toContain('12 → 3'); await ecrire(COMBAT, { arme_2_atouts: 'Précise' }); return `${metal} / ${cuir}`;
        });
        await cas('ARME-05', async () => {
            await ecrire(COMBAT, { arme_2_atouts: 'Taille' }); await poserLePlateau(); await ouvrir(COMBAT); await frapper(23, 64, 'Épée précise');
            await expect(panneau().locator('[data-atouts-a-la-main]')).toContainText('Taille'); await ecrire(COMBAT, { arme_2_atouts: 'Précise' });
        });
        await cas('ARME-06', async () => {
            await poserLePlateau(); await ouvrir(COMBAT); await choisir('competence_libre_1');
            await panneau().getByLabel('Cible du tir').selectOption({ label: '[RECETTE] Opposant humain' });
            await panneau().getByLabel('Arme du Test').selectOption('Arc');
            const texte = (await panneau().locator('[data-preparation-warhammer]').innerText()) + (await panneau().locator('[data-adversaire-warhammer]').innerText());
            const bandes = /port[ée]e|m[èe]tres|distance/i.test(texte);
            await difficulte('Facile'); const v = await aNePasDepasser(); expect(v).toContain('= 87');
            await photo(f, '06-tir');
            await lancer(23); await expect(panneau().locator('[data-zone-warhammer]')).toHaveText('Bras droit');
            return `portées ${bandes ? 'proposées' : 'non proposées : se règlent par la Difficulté'} ; ${v} ; ${await compte()}`;
        });
        await cas('AV-01', async () => {
            await poserLePlateau([1, 2]); await ouvrir(COMBAT); await frapper(23, 64);
            await panneau().getByRole('button', { name: 'Porter le coup' }).click();
            await expect.poll(async () => (await plateau()).map(c => c.avantage)).toEqual([2, 0]);
        });
        const surLaCarte = async () => { await f.keyboard.press('Escape'); await ouvrirLeModule(g, 'Combat-OS'); await expect(f.getByRole('group', { name: 'Avantage de [RECETTE] COMBAT' })).toBeVisible(); };
        await cas('AV-02', async () => {
            await poserLePlateau([0, 2]);
            await f.evaluate(() => { const c = (window as unknown as Fenetre).useCombatStore.getState(); c.applyDamage(1, 'physique', [c.combatants[1].id]); });
            await expect.poll(async () => (await plateau()).map(c => [c.hp, c.avantage])).toEqual([[12, 0], [11, 0]]);
        });
        await cas('AV-03', async () => {
            await poserLePlateau();
            await f.evaluate(() => { const s = (window as unknown as Fenetre).useCombatStore.getState(), id = s.combatants[0].id;
                for (const n of ['Exténué', 'Sonné', 'Sonné']) s.addStatus(id, { name: n, icon: '💫', duration: 0 }); });
            await ouvrir(COMBAT); await choisir('athletisme'); const a = await aNePasDepasser(); expect(a).toContain('= 20');
            await f.evaluate(() => { const s = (window as unknown as Fenetre).useCombatStore.getState(), c = s.combatants[0]; for (const e of c.statuses.filter(x => x.name === 'Sonné')) s.removeStatus(c.id, e.id); });
            await expect(panneau().locator('[data-valeur-warhammer]')).toContainText('30'); return a;
        });
        await cas('AV-04', async () => {
            await poserLePlateau([2, 0]); await f.evaluate(() => (window as unknown as Fenetre).useCombatStore.setState({ round: 2 }));
            await f.evaluate(() => { const s = (window as unknown as Fenetre).useCombatStore; s.setState(e => ({ combatants: e.combatants.map(c => c.warhammer ? { ...c, warhammer: { ...c.warhammer, gagneAuRound: 0 } } : c) })); });
            await surLaCarte(); const fin = f.getByRole('region', { name: 'Fin du Round 1' }); await expect(fin).toContainText('2 → 1');
            await photo(f, '07-combat'); await fin.getByRole('button', { name: 'Appliquer' }).click();
            await expect.poll(async () => (await plateau())[0].avantage).toBe(1);
        });
        await cas('AV-05', async () => {
            await poserLePlateau(); await f.evaluate(() => { const s = (window as unknown as Fenetre).useCombatStore; s.setState(e => ({ combatants: [...e.combatants].reverse().map(c => ({ ...c, init: 0 })) })); });
            await surLaCarte(); await f.getByRole('button', { name: /Initiative|Jet Système/i }).first().click();
            await expect.poll(async () => (await plateau()).map(c => c.init)).toEqual([42, 30]);
        });
        await cas('COUP-06', async () => {
            await poserLePlateau(); await cible({ points_blessure: 4 });
            await f.evaluate(() => { const c = (window as unknown as Fenetre).useCombatStore.getState(); c.updateCombatant(c.combatants[1].id, { hp: 4 }); c.applyDamage(-3, 'soin', [c.combatants[1].id]); });
            const o = (await plateau())[1]; const s = (await cible()).points_blessure; return `plateau ${o.hp}, fiche ${s}`;
        });

        await cas('CARTE-BARRE', async () => {
            await poserLePlateau(); await surLaCarte();
            const saisir = (rang: number, v: string) => f.getByTitle('Actuel', { exact: true }).nth(rang).fill(v);
            await saisir(0, '5'); await saisir(1, '6'); await expect(f.getByTitle('Actuel', { exact: true }).nth(0)).toHaveValue('5');
            await f.evaluate(() => { const c = (window as unknown as Fenetre).useCombatStore.getState(); for (const x of c.combatants) c.addStatus(x.id, { name: 'Sonné', icon: '💫', duration: 1 }); });
            const pj = await f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p => p.characters).find(c => c.name === '[RECETTE] COMBAT')!.sheetData!.points_blessure);
            const lu = [(await plateau())[0].hp, pj, (await plateau())[1].hp, (await cible()).points_blessure];
            await ecrire(COMBAT, { points_blessure: 12 }); expect(lu).toEqual([5, 5, 6, 6]); return lu.join(' / ');
        });
        for (const [id, bouton, montant, attendu] of [['CARTE-SOIN', 'Soigner', 3, 7], ['CARTE-DEGATS', 'Infliger dégâts', 2, 2]] as const) await cas(id, async () => {
            await poserLePlateau(); await ouvrir(COMBAT); await frapper(23, 64);
            await panneau().getByRole('button', { name: 'Porter le coup' }).click(); await expect(panneau().getByText('Le coup est porté.')).toBeVisible();
            await surLaCarte();
            await f.getByTitle('Intensité').nth(1).fill(String(montant)); await f.getByTitle(bouton, { exact: true }).nth(1).click();
            await expect.poll(async () => (await plateau())[1].hp).toBe(attendu); await photo(f, `carte-${bouton === 'Soigner' ? 'soin' : 'degats'}`);
            await ouvrir(COMBAT); await frapper(23, 64);
            const s = await suite(), surSaFiche = (await cible()).points_blessure;
            expect(`carte ${(await plateau())[1].hp}, fiche ${surSaFiche}, coup suivant ${s.match(/\d+ → \d+/)![0].split(' ')[0]}`).toBe(`carte ${attendu}, fiche ${attendu}, coup suivant ${attendu}`);
        });
        for (const [id, bouton, montant, attendu] of [['PJ-SOIN', 'Soigner', 3, 12], ['PJ-DEGATS', 'Infliger dégâts', 2, 10]] as const) await cas(id, async () => {
            await poserLePlateau(); await surLaCarte();
            await f.getByTitle('Intensité').first().fill(String(montant)); await f.getByTitle(bouton, { exact: true }).first().click();
            await expect.poll(async () => [(await plateau())[0].hp, Number(await valeur(COMBAT, 'points_blessure'))]).toEqual([attendu, attendu]);
            await ecrire(COMBAT, { points_blessure: 12 });
        });

        // ── 07 : les réserves ──
        await f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().clearCombatants());
        const reserves = async () => { const v = (await fiche(RESERVES)).sheetData!; return [v.chance, v.destin, v.determination, v.resilience]; };
        const carte = () => panneau().locator('[data-reserves-warhammer]').first();
        await cas('RES-01', async () => {
            await ouvrir(RESERVES); await choisir('capacite_combat'); await lancer(81);
            await panneau().getByRole('button', { name: 'Relancer (1 Chance)' }).click();
            await expect.poll(reserves).toEqual([1, 2, 1, 2]); await expect(panneau().getByRole('button', { name: 'Relancer (1 Chance)' })).toHaveCount(0);
            await ecrire(RESERVES, { chance: 2 });
        });
        await cas('RES-02', async () => {
            await lancer(21); expect(await resultat()).toContain('DR +2'); await panneau().getByRole('button', { name: '+1 DR (1 Chance)' }).click();
            await expect.poll(resultat).toContain('DR +3'); expect(await resultat()).toMatch(/^21 /); expect(await reserves()).toEqual([1, 2, 1, 2]);
        });
        await cas('RES-03', async () => { await ecrire(RESERVES, { chance: 0 }); await lancer(81); await expect(panneau().locator('[data-chance-warhammer]')).toHaveCount(0); expect(await reserves()).toEqual([0, 2, 1, 2]); });
        await cas('RES-04', async () => {
            await ecrire(RESERVES, { chance: 3 }); await ouvrir(RESERVES);
            const destin = carte().getByRole('group', { name: 'Destin' }), geste = destin.getByRole('button').first();
            await geste.click(); await destin.getByRole('button', { name: 'Annuler' }).click(); expect(await reserves()).toEqual([3, 2, 1, 2]);
            await geste.click(); await destin.getByRole('button', { name: 'Le perdre' }).click(); await expect.poll(reserves).toEqual([2, 1, 1, 2]);
            await ecrire(RESERVES, { destin: 2, chance: 2 });
        });
        await cas('RES-05', async () => {
            const b = carte().getByRole('button', { name: 'Motivation suivie : +1' }); await b.click(); await expect.poll(reserves).toEqual([2, 2, 2, 2]); await expect(b).toBeDisabled();
        });
        await cas('RES-06', async () => {
            const r = carte().getByRole('group', { name: 'Résilience' }); await r.getByRole('button').first().click(); await r.getByRole('button', { name: 'Le perdre' }).click();
            await expect.poll(reserves).toEqual([2, 2, 1, 1]); await photo(f, '08-reserves'); await ecrire(RESERVES, { resilience: 2 });
        });
        await cas('RES-07', async () => {
            await ecrire(RESERVES, { chance: 0 }); await f.getByRole('button', { name: /Début de séance/ }).click(); await expect.poll(reserves).toEqual([3, 2, 1, 2]);
            const autres = await Promise.all([JET, HEDWIG].map(id => valeur(id, 'chance'))); return `les autres PJ de la campagne : Chance ${autres.join(' et ')} (2 au départ, Chanceux 1)`;
        });

        // ── 08 : la fiche HTML et le Formulaire ──
        const html = f.frameLocator('iframe').first(), cle = (k: string) => html.locator(`[data-key="${k}"]`).first();
        await cas('FICHE-01', async () => {
            await ouvrir(JET, 'Fiche du jeu'); const creer = f.getByRole('button', { name: /Créer une fiche pour/ });
            await expect(creer).toBeEnabled({ timeout: 20_000 }); await creer.click();
            await expect(cle('identity.name')).toHaveValue('[RECETTE] JET', { timeout: 30_000 });
            await expect(cle('attributes.weapon_skill.current')).toHaveValue('45');
            await f.waitForTimeout(800); await photo(f, '09-fiche');
            await cle('skills.charm.advances').fill('7'); await cle('skills.charm.advances').blur();
            await expect.poll(async () => Number(await valeur(JET, 'charme')), { timeout: 15_000 }).toBe(7);
            await ongletDeLaFiche(f, 'Lancer un test'); await choisir('charme'); await expect(panneau().locator('[data-score-warhammer]')).toContainText('= 48');
        });
        await cas('FICHE-02', async () => {
            await ongletDeLaFiche(f, 'Formulaire'); const force = f.getByLabel('Force', { exact: true }).first(); await force.fill('39');
            await f.getByRole('button', { name: 'Sauvegarder', exact: true }).click(); await expect.poll(async () => Number(await valeur(JET, 'force'))).toBe(39);
            await ongletDeLaFiche(f, 'Fiche du jeu'); await expect(cle('attributes.strength.current')).toHaveValue('39', { timeout: 15_000 });
        });
        await cas('FICHE-04', async () => {
            await ouvrir(JET, 'Formulaire');
            const champ = (n: string) => f.getByLabel(n, { exact: true }).first();
            await champ('Endurance').fill('38'); await champ('Force Mentale').fill('31'); await f.getByRole('button', { name: 'Sauvegarder', exact: true }).click();
            await expect.poll(async () => (await fiche(JET)).maxHp).toBe(12);
            const sauver = () => f.getByRole('button', { name: 'Sauvegarder', exact: true }).click();
            await f.getByLabel(/^Petit/).first().fill('1'); await sauver(); await expect.poll(async () => (await fiche(JET)).maxHp).toBe(9); const petit = await fiche(JET);
            await f.getByLabel(/^Petit/).first().fill('0'); await champ('Endurance').fill('34'); await champ('Force Mentale').fill('37'); await champ('Force').fill('35'); await sauver();
            await expect.poll(async () => (await fiche(JET)).maxHp).toBe(12); return `Petit : ${petit.hp}/${petit.maxHp} ; remis : ${(await fiche(JET)).hp}/12`;
        });
        await cas('FICHE-05', async () => {
            await ouvrir(JET, 'Fiche du jeu'); await expect(cle('skills.advanced.2.name')).toBeVisible({ timeout: 30_000 });
            await cle('skills.advanced.2.name').fill('Savoir (Droit des péages de la Reik et de ses affluents)'); await cle('skills.advanced.2.name').blur();
            await cle('skills.advanced.2.advances').fill('2'); await cle('skills.advanced.2.advances').blur();
            await expect.poll(async () => [await valeur(JET, 'competence_libre_3_nom'), Number(await valeur(JET, 'competence_libre_3'))], { timeout: 15_000 })
                .toEqual(['Savoir (Droit des péages de la Reik et de ses affluents)', 2]);
        });
        await cas('FICHE-03', async () => {
            await ouvrir(COMBAT, 'Fiche du jeu'); const creer = f.getByRole('button', { name: /Créer une fiche pour/ });
            await expect(creer).toBeEnabled({ timeout: 20_000 }); await creer.click();
            await expect(cle('identity.name')).toHaveValue('[RECETTE] COMBAT', { timeout: 30_000 });
            await html.getByRole('combobox').first().selectOption({ index: 1 }); await expect(cle('weapons.0.name')).toHaveValue('Épée de travail');
            await cle('weapons.0.qualities').fill('Précise'); await cle('weapons.0.qualities').blur();
            await expect.poll(() => valeur(COMBAT, 'arme_1_atouts'), { timeout: 15_000 }).toBe('Précise'); await f.waitForTimeout(500); await photo(f, '10-fiche-verso');
            await ongletDeLaFiche(f, 'Lancer un test'); await choisir('corps_a_corps_base'); await expect(panneau().locator('[data-valeur-warhammer]')).toContainText('65'); await ecrire(COMBAT, { arme_1_atouts: '' });
        });

        // ── 13 à 20 : le second chantier, au poste ──
        const outils: OutilsDeRecette = { g, f, P, cas, photo, panneau, ouvrir, choisir, lancer, resultat, aNePasDepasser, opposer, suite, compte, ecrire, valeur, cible, plateau, poserLePlateau };
        if (lot.secondChantier) await jouerAuPoste(outils);

        // ── 11 : une vraie tablette ──
        const recus: string[] = [];
        const navigateur = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
        try {
            const allumer = async (appareil: string) => {
            const contexte = await navigateur.newContext({ viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true, locale: 'fr-FR', serviceWorkers: 'block', reducedMotion: 'reduce' });
            await presenterLaTablette(contexte, appareil);
            await contexte.route('**/*', route => {
                const u = new URL(route.request().url());
                if (['about:', 'blob:', 'data:'].includes(u.protocol)) return route.continue();
                if (u.hostname !== '127.0.0.1') return route.abort();
                if (u.port === String(PORT_FICHES_PAR_DEFAUT)) { u.port = String(g.ports.fiches); return route.continue({ url: u.href }); }
                return [String(g.ports.fiches), String(g.ports.sync)].includes(u.port) ? route.continue() : route.abort();
            });
            const t = await contexte.newPage(); surveiller(t, 'tablette'); t.setDefaultTimeout(20_000);
            return { contexte, t };
            };
            const { contexte, t } = await allumer('recette-warhammer-pont');
            t.on('websocket', ws => ws.on('framereceived', x => { recus.push(String(x.payload)); }));
            await poserLePlateau();
            await t.goto(`http://127.0.0.1:${g.ports.sync}/?window=tablet&sync=${g.ports.sync}`);
            await cas('TABLETTE', async () => {
                await t.getByRole('button', { name: /\[RECETTE\] JET/ }).tap(); await expect(t.getByText('Connecté', { exact: true })).toBeVisible({ timeout: 15_000 });
                await photo(t, '11-tablette'); expect(await t.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
            });
            await cas('SEC-05', async () => {
                await ecrire(JET, { chance: 2, charme: 5 }); await ouvrir(JET); await choisir('charme'); await difficulte('Accessible');
                await panneau().getByRole('button', { name: /^Demander à/ }).click();
                const banniere = t.getByRole('region', { name: 'Le meneur te demande un jet' }); await expect(banniere).toContainText('Charme', { timeout: 15_000 });
                await t.getByTitle('Fiche Personnage', { exact: true }).tap().catch(() => undefined);
                await ongletDeLaFiche(t, 'Lancer un test');
                await t.locator('[data-reserves-warhammer]').first().getByRole('group', { name: 'Détermination' }).getByRole('button').first().tap();
                await expect.poll(async () => Number(await valeur(JET, 'determination'))).toBe(0);
                await expect(banniere).toBeVisible(); await banniere.getByRole('button', { name: 'Lancer' }).tap();
                const p = t.locator('#fiche-joueur-test [data-panneau-de-jet]').first(); await expect(p.locator('[data-valeur-warhammer]')).toContainText('66');
                await p.getByRole('button', { name: 'Lancer', exact: true }).tap(); await expect(p.locator('[data-resultat-warhammer]')).toBeVisible();
                await photo(t, '12-tablette-test');
                await expect.poll(async () => (await journal()).filter(l => l.includes('Charme') && l.includes('contre 66')).length, { timeout: 10_000 }).toBe(1);
                if (lot.secondChantier) await cas('COR-06', async () => { await expect(t.locator('[data-corruption-du-joueur]')).toHaveCount(0); await expect(panneau().locator('[data-corruption-warhammer]')).toBeVisible(); });
                await expect(p.getByText('Motivation suivie')).toHaveCount(0); await expect(p.getByText('Test opposé à')).toHaveCount(0);
                await ecrire(JET, { determination: 1 });
            });
            await cas('TABLETTE-FICHE', async () => {
                await ongletDeLaFiche(t, 'Ma fiche'); const h = t.frameLocator('iframe:visible'); await expect(h.locator('[data-key="identity.name"]').first()).toHaveValue('[RECETTE] JET', { timeout: 60_000 });
                await h.locator('[data-key="skills.gossip.advances"]').first().fill('4'); await h.locator('[data-key="skills.gossip.advances"]').first().blur();
                const sauver = h.getByRole('button', { name: /Sauvegarder/ }); if (await sauver.isVisible()) await sauver.tap();
                await expect.poll(async () => Number(await valeur(JET, 'ragot')), { timeout: 15_000 }).toBe(4); await photo(t, '13-tablette-fiche'); await ecrire(JET, { ragot: 0 });
            });
            await cas('SEC-04', async () => {
                const reveler = (cle: string, isRevealed: boolean) => f.evaluate(({ id, isRevealed }) => (window as unknown as Fenetre).useSessionOSStore.setState(e => ({ clues: e.clues.map(c => c.id === id ? { ...c, isRevealed } : c) })), { id: `${P}indice-recette-${cle}`, isRevealed });
                const avant = recus.length; await reveler('public', true);
                await expect.poll(() => recus.slice(avant).some(x => x.includes('Pièce publique de recette')), { timeout: 15_000 }).toBe(true);
                expect(recus.some(x => x.includes('Pièce privée'))).toBe(false); await reveler('public', false);
            });
            await cas('SEC-01', async () => { expect(recus.length).toBeGreaterThan(3); expect(recus.filter(x => x.includes(SECRET))).toHaveLength(0); const pleins = recus.flatMap(x => x.match(/"(gmSecrets|notesDuMeneur|gmNotes|gmSecretInfo)":"(?!•••••")[^"]{1,80}/g) ?? []); expect([...new Set(pleins)]).toEqual([]); return `${recus.length} trames lues`; });
            await cas('SEC-02', async () => { expect(recus.filter(x => x.includes('Témoin caché'))).toHaveLength(0); });
            await cas('SEC-03', async () => {
                // Tout objet qui porte le nom ou l'identifiant de l'adversaire : que dit-il de sa santé et de sa fiche ?
                const cles = new Set<string>(); const fouiller = (v: unknown): void => { if (!v || typeof v !== 'object') return;
                    const o = v as Record<string, unknown>; if (o.id === CIBLE || o.sourceEntityId === CIBLE || o.name === '[RECETTE] Opposant humain') Object.keys(o).forEach(k => cles.add(k)); Object.values(o).forEach(fouiller); };
                for (const x of recus) { try { fouiller(JSON.parse(x)); } catch { /* trame non JSON */ } }
                expect(cles.size).toBeGreaterThan(0); expect([...cles].filter(k => /^(hp|hpMax|maxHp|healthSystem|sheetData|gmSecretInfo|roleplayingNotes)$/.test(k))).toEqual([]);
                return `le joueur reçoit : ${[...cles].join(', ')}`;
            });
            await contexte.close();
            const surUneTablette: SurUneTablette = async (appareil, nom, faire) => {
                const autre = await allumer(appareil);
                try {
                    await autre.t.goto(`http://127.0.0.1:${g.ports.sync}/?window=tablet&sync=${g.ports.sync}`);
                    await autre.t.getByRole('button', { name: nom }).tap(); await expect(autre.t.getByText('Connecté', { exact: true })).toBeVisible({ timeout: 15_000 });
                    await autre.t.getByTitle('Fiche Personnage', { exact: true }).tap(); await ongletDeLaFiche(autre.t, 'Lancer un test');
                    await faire(autre.t, autre.t.locator('#fiche-joueur-test [data-panneau-de-jet]').first());
                } finally { await autre.contexte.close(); }
            };
            if (lot.secondChantier) await jouerSurLaTablette(outils, surUneTablette);
        } finally { await navigateur.close(); }

        // ── 12 : la restauration locale, puis un vrai redémarrage ──
        await cas('IMP-04', async () => {
            await ouvrir(JET, 'Formulaire'); const argent = f.getByLabel(/argent|Pistoles/i).first();
            for (const v of ['4', '5']) { await argent.fill(v); await f.getByRole('button', { name: 'Sauvegarder', exact: true }).click(); await expect.poll(async () => Number(await valeur(JET, 'richesse_argent'))).toBe(Number(v)); }
            await f.waitForTimeout(3_000); await g.quitter();
            g = await lancerGmOs({ profil }); f = g.fenetre; surveiller(f, 'poste rouvert'); await attendreLHydratation(g);
            expect(Number(await valeur(JET, 'richesse_argent'))).toBe(5); expect((await valeur(HEDWIG, 'force'))).toBe(38);
            expect(await f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().scenes.find(s => s.id === id)!.notesDuMeneur, `${P}scene-01-1`)).toContain('TEMOIN_FICTION');
            expect(await valeur(JET, 'competence_libre_3_nom')).toBe('Savoir (Droit des péages de la Reik et de ses affluents)');
            expect(await f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.getState().players.map(p => p.characters.length))).toEqual(Array(3).fill(1 + lot.pj / 3));
        });
        if (lot.secondChantier) await cas('FOC-06', async () => {
            const sorcier = `${P}pj-sorcier`; expect([await valeur(sorcier, 'focalisation_sort'), Number(await valeur(sorcier, 'focalisation_dr'))]).toEqual(['Attaques en chaîne', 3]);
            await f.setViewportSize({ width: 1440, height: 1400 }).catch(() => undefined); await ouvrir(sorcier); await choisir('competence_libre_2');
            await panneau().getByRole('combobox', { name: 'Sort', exact: true }).selectOption('sort_2'); await expect(panneau().locator('[data-focalisation] [data-total]')).toHaveText('3 / 6');
        });
        await cas('ERREURS', async () => { expect(erreurs).toEqual([]); });
    } finally {
        fs.writeFileSync(path.join(LOT, 'verification-electron.json'), JSON.stringify({ date: new Date().toISOString(),
            archive: { fichier: ARCHIVE, sha256: createHash('sha256').update(fs.readFileSync(path.join(LOT, ARCHIVE))).digest('hex') },
            appareilPhysique: false, reussis: constats.filter(c => c.reussi).length, echecs: constats.filter(c => !c.reussi).length, erreurs, constats }, null, 2) + '\n');
        await g.fermer().catch(() => undefined);
        fs.rmSync(profil, { recursive: true, force: true });
    }
    expect(constats.filter(c => !c.reussi).map(c => `${c.id} : ${c.observe}`)).toEqual([]);
}
