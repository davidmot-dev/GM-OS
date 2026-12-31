import { test, expect, chromium, type Browser } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, ongletDeLaFiche, presenterLaTablette, type GmOsLance } from './lancerGmOs';
import { jugerLeTest } from '../src/modules/dice/systemes/warhammer';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useDiceStore } from '../src/stores/useDiceStore';
import type { useCombatStore } from '../src/modules/combat/useCombatStore';

/**
 * **Le Test de Warhammer, du poste à la tablette** — 30/12/2026, tâche T5 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`, critère C23.
 *
 * Le meneur règle « Accessible » et demande Athlétisme à Molli. Une tablette (Edge, 768 × 1024, tactile)
 * reçoit la demande déjà réglée et lance. Le DR qu'elle affiche est celui de la règle, et celui que le
 * poste enregistre. Puis le poste oppose Molli à un garde. Les dés sont tirés pour de vrai : l'essai
 * recalcule le DR depuis le dé affiché. Enfin (T6) le coup, les deux dés saisis : la zone, le compte, et
 * la fiche du garde après « Porter le coup ». Et (T7) la Chance dépensée sur la tablette, écrite chez le
 * meneur, que « Début de séance » rend. Et (T8) l'arme : Précise voyage avec la demande, et les Atouts se
 * lisent ligne à ligne sous le coup. Et (31/12, second chantier, T4) le Sombre Pacte accepté sur la tablette,
 * puis la mutation tirée et inscrite au poste.
 *
 * Pilote **fictif** : celui de David n'existe pas encore (T9). Il n'éprouve que le panneau.
 *
 *   npm run build
 *   npx playwright test e2e/jetDeWarhammerSurLaTablette.spec.ts
 */
const DEMO = path.join(path.dirname(fileURLToPath(import.meta.url)), 'donnees', 'campagne-de-demo.json');
const SORTIE = path.resolve('output/verification-warhammer-t5');
const CAMPAGNE = 'recette-warhammer', MOLLI = 'recette-pj-molli';
const FICHE = { id: 'tpl-warhammer-essai', name: 'Fiche fictive de Warhammer', emoji: '🐀', sections: [
    { id: 'caracteristiques', label: 'Caractéristiques', fields: [
        { id: 'cc', label: 'Capacité de Combat', type: 'number', defaultValue: 0 }, { id: 'ag', label: 'Agilité', type: 'number', defaultValue: 0 },
        { id: 'fm', label: 'Force Mentale', type: 'number', defaultValue: 0 }, { id: 'soc', label: 'Sociabilité', type: 'number', defaultValue: 0 }] },
    { id: 'competences', label: 'Compétences', fields: [
        { id: 'athletisme', label: 'Athlétisme', type: 'number' }, { id: 'melee', label: 'Corps à corps', type: 'number' },
        { id: 'resistance', label: 'Résistance', type: 'number' }, { id: 'calme', label: 'Calme', type: 'number' },
        { id: 'priere', label: 'Prière', type: 'number' }, { id: 'magick', label: 'Langue (Magick)', type: 'number' }, { id: 'focalisation', label: 'Focalisation', type: 'number' }] },
    { id: 'sorts', label: 'Sorts et Prières', fields: [{ id: 'peche', label: 'Points de Péché', type: 'number' },
        ...['s1', 's1_portee', 's1_cible', 's1_duree', 's1_effets', 's2', 's2_portee', 'foc_sort'].map(id => ({ id, label: id, type: 'text' })),
        ...['s2_ni', 'foc_dr'].map(id => ({ id, label: id, type: 'number' }))] },
    { id: 'combat', label: 'Combat', fields: [
        ...['e', 'f', 'pb', 'pb_max', 'pa_bras'].map(id => ({ id, label: id, type: 'number' })),
        ...['', '2', '3'].flatMap(n => [`arme${n}`, `degats${n}`, `atouts${n}`]).map(id => ({ id, label: id, type: 'text' }))] },
    { id: 'reserves', label: 'Destin et Résilience', fields: ['chance', 'destin', 'determination', 'resilience'].map(id => ({ id, label: id, type: 'number' })) },
    { id: 'corruption', label: 'Corruption', fields: [{ id: 'race', label: 'Race', type: 'text' }, { id: 'points_corruption', label: 'Points de Corruption', type: 'number' },
        { id: 'mutation', label: 'Mutation', type: 'textarea' }] },
] };
const PILOTE = {
    id: 'pilote-warhammer-essai', name: 'Pilote fictif de Warhammer', templateId: FICHE.id, version: '0.0.1',
    dice: { defaultDice: '1d100', logic: 'threshold', engine: 'standard' },
    jet: {
        sens: 'sous-ou-egal', reserve: { base: 1, max: 1, faces: 100 },
        seuil: [{ id: 'test', label: 'Test', sectionId: 'competences', sectionsSupplementaires: ['caracteristiques'] }],
        warhammer: { caracteristiques: ['cc', 'ag'], saisie: 'augmentations', competences: { athletisme: { caracteristique: 'ag' }, melee: { caracteristique: 'cc' },
            resistance: { caracteristique: 'e' }, calme: { caracteristique: 'fm' }, priere: { caracteristique: 'soc' }, magick: { caracteristique: 'fm' }, focalisation: { caracteristique: 'fm' } },
            prieres: { peche: 'peche' }, sorts: [{ nom: 's1', portee: 's1_portee', cible: 's1_cible', duree: 's1_duree', effets: 's1_effets' }, { nom: 's2', ni: 's2_ni', portee: 's2_portee' }],
            magie: { focalisation: { sort: 'foc_sort', dr: 'foc_dr' } },
            codes: { E: 'e', FM: 'fm' }, corruption: { points: 'points_corruption', mutation: 'mutation', race: 'race', resistance: 'resistance', calme: 'calme' },
            combat: { corpsACorps: ['melee'] },
            reserves: { chance: 'chance', destin: 'destin', determination: 'determination', resilience: 'resilience' } },
    },
    combat: {
        defaultHealthType: 'hp', statsToTrack: [{ fieldId: 'pb', label: 'Points de Blessure', isMainHP: true, max: 'pb_max' }],
        blessuresWarhammer: { mecanique: 'warhammer', endurance: 'e', force: 'f', armures: { brasDroit: 'pa_bras' }, armes: ['', '2', '3'].map(n => ({ nom: `arme${n}`, degats: `degats${n}`, atouts: `atouts${n}` })) },
    },
};

type Fenetre = { useSessionOSStore: typeof useSessionOSStore; useDiceStore: typeof useDiceStore; useCombatStore: typeof useCombatStore };
let gmos: GmOsLance;
let navigateur: Browser;

function semence(): string {
    const s = JSON.parse(fs.readFileSync(DEMO, 'utf8'));
    const os_ = s.modules.sessionOS;
    os_.campaigns.push({ id: CAMPAGNE, name: 'Recette · Warhammer', system: PILOTE.id, description: 'Campagne fictive.', activeLocationIds: [] });
    os_.customGameDrivers.push(PILOTE);
    os_.customSheetTemplates.push(FICHE);
    os_.players.push({ id: 'recette-joueuse', realName: 'Joueuse', avatarUrl: '', isOnline: false, characters: [{
        id: MOLLI, name: 'Molli', portraitUrl: '', campaignId: CAMPAGNE, templateId: FICHE.id, systemId: PILOTE.id,
        sheetData: { cc: 45, ag: 30, athletisme: 4, melee: 10, e: 30, f: 35, pb: 12, pb_max: 12, arme: 'Épée', degats: '+BF +4',
            arme2: 'Rapière', degats2: '+BF +4', atouts2: 'Rapide, Empaleuse, Précise', arme3: 'Bec de corbin', degats3: '+BF +4', atouts3: 'Dévastatrice, Percutante, Perforante, Taille',
            chance: 2, destin: 2, determination: 1, resilience: 1, fm: 42, resistance: 10, race: 'Halfling', points_corruption: 7,
            soc: 42, priere: 20, peche: 2, s1: 'Bénédiction de Guérison', s1_portee: 'Contact', s1_cible: '1', s1_duree: 'Instantanée', s1_effets: '+1 Point de Blessure',
            magick: 20, focalisation: 15, s2: 'Grande barrière', s2_ni: 8, s2_portee: '10 mètres' },
    }] });
    os_.entities.push({ id: 'recette-garde', type: 'npc', name: 'Garde', campaignId: CAMPAGNE, templateId: FICHE.id, sheetData: { cc: 35, ag: 30, melee: 5, e: 35, f: 30, pb: 11, pb_max: 11, pa_bras: 1,
        arme: 'Hallebarde', degats: '+BF +4', arme2: 'Main gauche', degats2: '+BF +2', atouts2: 'Défensive' } });
    const chemin = path.join(os.tmpdir(), `gmos-semence-recette-warhammer-${process.pid}.json`);
    fs.writeFileSync(chemin, JSON.stringify(s));
    return chemin;
}

test.beforeAll(async () => {
    test.setTimeout(120_000);
    fs.mkdirSync(SORTIE, { recursive: true });
    gmos = await lancerGmOs({ semence: semence() });
    await attendreLHydratation(gmos);
    const fenetre = await gmos.application.browserWindow(gmos.fenetre);
    await fenetre.evaluate(w => w.webContents.setAudioMuted(true));
    await expect(gmos.fenetre.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 15_000 });
    await gmos.fenetre.setViewportSize({ width: 1440, height: 1600 });
    await gmos.fenetre.evaluate(({ campagne, personnage }) => {
        const f = window as unknown as Fenetre;
        f.useSessionOSStore.getState().setActiveCampaign(campagne);
        f.useSessionOSStore.setState(e => ({ sessions: [{ ...e.sessions[0], id: `recette-${campagne}`, campaignId: campagne,
            status: 'active', sessionEntityIds: [personnage], publicSummary: '' }] }));
    }, { campagne: CAMPAGNE, personnage: MOLLI });
    navigateur = await chromium.launch({ channel: 'msedge', args: ['--mute-audio'] });
});
test.afterAll(async () => { await navigateur?.close(); await gmos?.fermer(); });

const dr = (n: number) => `DR ${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;

test('le meneur règle, la tablette lance, le DR est le même des deux côtés (C23)', async () => {
    test.setTimeout(180_000);
    const f = gmos.fenetre;
    const contexte = await navigateur.newContext({ viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true,
        locale: 'fr-FR', serviceWorkers: 'block', reducedMotion: 'reduce' });
    try {
        await contexte.route('**/*', route => {
            const u = new URL(route.request().url());
            if (['data:', 'blob:'].includes(u.protocol)) return route.continue();
            return u.hostname === '127.0.0.1' && u.port === String(gmos.ports.sync) ? route.continue() : route.abort();
        });
        await presenterLaTablette(contexte, 'recette-warhammer');
        const tablette = await contexte.newPage();
        await tablette.goto(`http://127.0.0.1:${gmos.ports.sync}/?window=tablet&sync=${gmos.ports.sync}`);
        await tablette.getByRole('button', { name: /Molli/ }).click();
        await expect(tablette.getByText('Connecté', { exact: true })).toBeVisible({ timeout: 15_000 });

        // ── Le poste : Athlétisme 34, Accessible, 54 à ne pas dépasser ──
        await ouvrirLeModule(gmos, 'Tableau de Bord');
        await f.evaluate(id => {
            const s = (window as unknown as Fenetre).useSessionOSStore.getState();
            s.setSelectedPlayer('recette-joueuse'); s.setSelectedCharacter(id); s.setCurrentView('players');
        }, MOLLI);
        await ongletDeLaFiche(f, 'Lancer un test');
        const poste = f.locator('[data-panneau-de-jet]').first();
        await poste.locator('select').first().selectOption('athletisme');
        await expect(poste.locator('[data-score-warhammer]')).toHaveText('Agilité 30 + 4 Augmentations = 34');
        await poste.getByRole('button', { name: /^Accessible/ }).click();
        await expect(poste.locator('[data-valeur-warhammer]')).toContainText('54');
        await poste.screenshot({ path: path.join(SORTIE, 'poste-preparer.png') });
        await poste.getByRole('button', { name: 'Demander à Molli' }).click();

        // ── La tablette : la demande arrive réglée ──
        const banniere = tablette.getByRole('region', { name: 'Le meneur te demande un jet' });
        await expect(banniere).toContainText('Athlétisme', { timeout: 15_000 });
        await expect(banniere).toContainText('Accessible +20');
        await banniere.getByRole('button', { name: 'Lancer' }).click();
        const panneau = tablette.locator('#fiche-joueur-test [data-panneau-de-jet]').first();
        await expect(panneau.getByRole('button', { name: /^Accessible/ })).toHaveAttribute('aria-pressed', 'true', { timeout: 10_000 });
        await expect(panneau.locator('[data-valeur-warhammer]')).toContainText('54');
        await expect(panneau.getByText('Test opposé à')).toHaveCount(0);
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        const vu = panneau.locator('[data-resultat-warhammer]');
        await expect(vu).toBeVisible();
        await expect(tablette.getByTitle('Ouvrir le nouveau message')).toHaveCount(0, { timeout: 2_500 });
        await panneau.locator('[data-resultat-warhammer]').scrollIntoViewIfNeeded();
        await tablette.screenshot({ path: path.join(SORTIE, 'tablette.png') });

        const affiche = (await vu.locator('span').first().innerText()).trim();
        const attendu = jugerLeTest(affiche === '00' ? 100 : Number(affiche), 54);
        await expect(vu).toContainText(dr(attendu.dr));
        // ── Le poste enregistre le même dé, le même DR, le même mot ──
        await expect.poll(() => f.evaluate(() => {
            const r = (window as unknown as Fenetre).useDiceStore.getState().history.find(h => h.title?.includes('Athlétisme'));
            return r ? `${r.total} ${r.totalDisplay}` : '';
        }), { timeout: 10_000 }).toContain(`${attendu.de} `);
        expect(await f.evaluate(() => (window as unknown as Fenetre).useDiceStore.getState().history
            .find(h => h.title?.includes('Athlétisme'))!.totalDisplay)).toContain(`${dr(attendu.dr)} — ${affiche} contre 54`);

        // ── T7 : la Chance et la Détermination, dépensées sur la tablette, s'écrivent chez le meneur ──
        const reserves = () => f.evaluate(id => {
            const v = (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p => p.characters).find(c => c.id === id)!.sheetData!;
            return [v.chance, v.destin, v.determination, v.resilience];
        }, MOLLI);
        await panneau.getByRole('button', { name: '+1 DR (1 Chance)' }).click();
        await expect(vu).toContainText(dr(attendu.dr + 1));
        await vu.screenshot({ path: path.join(SORTIE, 'tablette-chance.png') });
        const carte = tablette.locator('[data-reserves-warhammer]').first();
        await carte.getByRole('button', { name: 'Tenir bon' }).click();
        await carte.getByRole('button', { name: 'Meurs un autre jour' }).click();
        await expect(carte.getByRole('button', { name: 'Le perdre' })).toBeVisible();
        await carte.screenshot({ path: path.join(SORTIE, 'tablette-reserves.png') });
        await expect.poll(reserves, { timeout: 10_000 }).toEqual([1, 2, 0, 1]);
        await expect.poll(() => f.evaluate(() => (window as unknown as Fenetre).useDiceStore.getState().history.map(h => h.title)), { timeout: 10_000 })
            .toEqual(expect.arrayContaining(['Molli — Athlétisme · +1 DR (1 Chance)', 'Molli — Tenir bon']));
        await f.getByRole('button', { name: /Début de séance/ }).click();
        await expect.poll(reserves).toEqual([2, 2, 0, 1]);
        await poste.locator('[data-carte-du-jeu="reserves-warhammer"]').screenshot({ path: path.join(SORTIE, 'poste-reserves.png') });

        // ── Le Test opposé, au poste ──
        await poste.locator('select').first().selectOption('melee');
        await poste.getByRole('button', { name: /^Intermédiaire/ }).click();
        await poste.getByLabel('Test opposé à').selectOption({ label: 'Garde' });
        await poste.getByLabel('Son Test').selectOption('melee');
        await expect(poste.locator('[data-valeur-adverse]')).toContainText('Garde : 40');
        await poste.getByRole('button', { name: 'Lancer', exact: true }).click();
        const issue = poste.locator('[data-issue-warhammer]');
        await expect(issue).toContainText(/l'emporte|Égalité parfaite/);
        await poste.screenshot({ path: path.join(SORTIE, 'poste-opposition.png') });
        const camps = await poste.locator('[data-camp-warhammer]').allInnerTexts();
        expect(camps).toHaveLength(2);
        expect(camps[0]).toContain('Molli — Corps à corps');
        expect(camps[1]).toContain('contre 40');

        // ── T6 : le coup, sur le plateau ──
        await f.evaluate(({ molli }) => {
            const combat = (window as unknown as Fenetre).useCombatStore.getState();
            combat.addCombatant({ name: 'Molli', init: 2, statuses: [], faction: 'player', isPlayer: true, sourcePlayerId: molli, hp: 12, hpMax: 12 } as never);
            combat.addCombatant({ name: 'Garde', init: 1, statuses: [], faction: 'enemy', isPlayer: false, sourceEntityId: 'recette-garde', hp: 11, hpMax: 11 } as never);
        }, { molli: MOLLI });
        const garde = () => f.evaluate(() => {
            const w = window as unknown as Fenetre;
            const c = w.useCombatStore.getState().combatants;
            const avantage = (nom: string) => c.find(x => x.name === nom)?.warhammer?.avantage ?? 0;
            return [w.useSessionOSStore.getState().entities.find(e => e.id === 'recette-garde')!.sheetData!.pb, avantage('Molli'), avantage('Garde')];
        });
        await poste.getByLabel('Test opposé à').selectOption({ label: 'Garde' });
        await expect(poste.getByLabel('Son Test')).toHaveValue('melee');
        await poste.getByRole('region', { name: 'Préparer' }).getByLabel(/Dé déjà lancé/).fill('23');
        await poste.getByRole('button', { name: 'Lancer', exact: true }).click();
        await poste.getByRole('button', { name: 'Saisir le dé' }).click();
        await poste.getByLabel('Dé de Garde').fill('61');
        await poste.getByRole('button', { name: 'Poser' }).click();
        await expect(poste.locator('[data-zone-warhammer]')).toHaveText('Bras droit');
        await expect(poste.locator('[data-suite-warhammer]')).toContainText('11 → 3');
        await poste.locator('[data-coup-warhammer]').screenshot({ path: path.join(SORTIE, 'poste-coup.png') });
        expect(await garde()).toEqual([11, 0, 0]);
        await poste.getByRole('button', { name: 'Porter le coup' }).click();
        await expect(poste.getByText('Le coup est porté.')).toBeVisible();
        expect(await garde()).toEqual([3, 1, 0]);

        // ── T8 : l'arme voyage avec la demande, et ses Atouts se comptent ──
        await poste.getByLabel('Arme du Test').selectOption('Rapière');
        await expect(poste.locator('[data-valeur-warhammer]')).toContainText('55 + 10 (Avantage 1) + 10 (Rapière, Précise)');
        await poste.getByRole('button', { name: 'Demander à Molli' }).click();
        await expect(banniere).toContainText('Rapière', { timeout: 15_000 });
        await banniere.getByRole('button', { name: 'Lancer' }).click();
        await expect(panneau.getByLabel('Arme du Test')).toHaveValue('Rapière', { timeout: 10_000 });
        await expect(panneau.locator('[data-valeur-warhammer]')).toContainText('75');
        await panneau.locator('[data-preparation-warhammer]').screenshot({ path: path.join(SORTIE, 'tablette-arme.png') });

        await poste.getByLabel('Arme du Test').selectOption('Bec de corbin');
        await poste.getByLabel('Son arme').selectOption('Main gauche');
        await poste.locator('[data-preparation-warhammer]').screenshot({ path: path.join(SORTIE, 'poste-arme.png') });
        await poste.getByRole('region', { name: 'Préparer' }).getByLabel(/Dé déjà lancé/).fill('28');
        await poste.getByRole('button', { name: 'Lancer', exact: true }).click();
        await poste.getByRole('button', { name: 'Saisir le dé' }).click();
        await poste.getByLabel('Dé de Garde').fill('41');
        await poste.getByRole('button', { name: 'Poser' }).click();
        await expect(poste.locator('[data-dr-de-l-arme]')).toHaveText('dont +1 par l’arme, Main gauche');
        await poste.getByLabel('Changer la zone').selectOption('brasDroit');
        const compte = poste.locator('[data-calcul-warhammer]');
        await expect(compte).toContainText('Dévastatrice');
        await expect(compte).toContainText('Armure, bras droit (1 PA, Perforante)');
        await expect(compte).toContainText('À appliquer à la main : Taille');
        await poste.locator('[data-coup-warhammer]').screenshot({ path: path.join(SORTIE, 'poste-coup-atouts.png') });

        // ── La Corruption : le pacte sur la tablette, la mutation au poste ──
        const ame = () => f.evaluate(id => {
            const v = (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p => p.characters).find(c => c.id === id)!.sheetData!;
            return [v.points_corruption, v.mutation ?? ''];
        }, MOLLI);
        // Le dé de la tablette, le temps de deux lancers : 88 contre 75, puis 22.
        const forcerLeDe = (hasard: number | null) => tablette.evaluate(h => {
            const w = window as unknown as { vraiHasard?: () => number };
            w.vraiHasard ??= Math.random;
            Math.random = h === null ? w.vraiHasard : () => h;
        }, hasard);
        await forcerLeDe(0.85);
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        const pacte = panneau.locator('[data-sombre-pacte]');
        await expect(pacte).toContainText('À 8, vous dépassez votre seuil');
        await panneau.locator('[data-resultat-warhammer]').screenshot({ path: path.join(SORTIE, 'tablette-sombre-pacte.png') });
        await forcerLeDe(0.25);
        await pacte.getByRole('button', { name: 'Accepter le pacte' }).click();
        await forcerLeDe(null);
        await expect(pacte).toHaveCount(0);
        await expect.poll(ame, { timeout: 10_000 }).toEqual([8, '']);
        await expect.poll(() => f.evaluate(() => (window as unknown as Fenetre).useDiceStore.getState().history.map(h => `${h.title} | ${h.totalDisplay}`)), { timeout: 10_000 })
            .toEqual(expect.arrayContaining([expect.stringMatching(/relance \(Sombre Pacte\)/), expect.stringMatching(/Sombre Pacte \| Corruption 7 → 8, au-dessus du seuil 7/)]));

        const corruption = poste.locator('[data-corruption-warhammer]');
        await corruption.screenshot({ path: path.join(SORTIE, 'poste-corruption.png') });
        await corruption.getByRole('button', { name: /^Contenir la Corruption/ }).click();
        await corruption.getByLabel(/Dé déjà lancé/).fill('72');
        await corruption.getByRole('button', { name: 'Lancer le Test' }).click();
        await corruption.screenshot({ path: path.join(SORTIE, 'poste-corruption-test.png') });
        await corruption.getByRole('button', { name: 'Passer à la mutation' }).click();
        await corruption.getByRole('button', { name: 'Tirer la mutation' }).click();
        await expect(corruption.locator('[data-mutation-tiree]')).toBeVisible();
        expect(await ame()).toEqual([8, '']);
        await corruption.screenshot({ path: path.join(SORTIE, 'poste-corruption-mutation.png') });
        await corruption.getByRole('button', { name: 'Inscrire sur la fiche' }).click();
        await expect.poll(ame).toEqual([4, expect.stringMatching(/^(Corps|Esprit) · \S/)]);
        const sienne = tablette.locator('[data-corruption-du-joueur]').first();
        await expect(sienne.locator('[data-points]')).toHaveText('4', { timeout: 10_000 });
        await expect(sienne).toContainText(String((await ame())[1]));
        await sienne.screenshot({ path: path.join(SORTIE, 'tablette-corruption.png') });

        // ── La prière : elle se dit sur la tablette, la Colère se tire au poste ──
        const peche = () => f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p => p.characters).find(c => c.id === id)!.sheetData!.peche, MOLLI);
        const journal = () => f.evaluate(() => (window as unknown as Fenetre).useDiceStore.getState().history.map(h => `${h.title} | ${h.totalDisplay}`));
        await poste.getByLabel('Test opposé à').selectOption('');
        await poste.locator('select').first().selectOption('priere');
        await poste.getByRole('button', { name: /^Intermédiaire/ }).click();
        await expect(poste.locator('[data-risque]')).toHaveText('Colère des dieux si le dé des unités fait 1 ou 2.');
        await poste.getByRole('region', { name: 'Composer' }).screenshot({ path: path.join(SORTIE, 'poste-priere-composer.png') });
        await poste.getByRole('button', { name: 'Demander à Molli' }).click();
        await expect(banniere).toContainText('Prière', { timeout: 15_000 });
        await banniere.getByRole('button', { name: 'Lancer' }).click();
        await expect(panneau.getByRole('combobox', { name: 'Prière', exact: true })).toHaveValue('s1', { timeout: 10_000 });
        await expect(panneau.locator('[data-risque]')).toContainText('Points de Péché : 2.');
        await expect(panneau.getByRole('button', { name: /Péché/ })).toHaveCount(0);
        await forcerLeDe(0.25);
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        await forcerLeDe(null);
        const suites = panneau.locator('[data-suites-de-la-priere]');
        await expect(suites).toContainText('votre prière est exaucée');
        await expect(suites.locator('[data-colere]')).toContainText('Le meneur tire le tableau.');
        await expect(suites.getByRole('button', { name: /Tirer/ })).toHaveCount(0);
        await suites.getByRole('button', { name: /^Cibles? : une de plus/ }).click();
        await panneau.locator('section[aria-label="Résultat"]').screenshot({ path: path.join(SORTIE, 'tablette-priere.png') });
        await suites.getByRole('button', { name: 'Dire au meneur' }).click();
        await expect.poll(journal, { timeout: 10_000 }).toEqual(expect.arrayContaining([
            expect.stringMatching(/Colère des dieux \| Bénédiction de Guérison — par le Péché : au meneur de tirer d100 \+ 20/),
            expect.stringMatching(/Bénédiction de Guérison · améliorations \| .*1 → 2/)]));
        // Le meneur tire le tableau sans refaire le Test, et le Péché ne baisse que sur son geste.
        const colere = poste.locator('[data-choix-de-la-priere] [data-colere]');
        await poste.getByRole('button', { name: 'Colère des dieux…' }).click();
        await colere.getByRole('button', { name: 'Tirer la Colère' }).click();
        await expect(colere).toContainText('Points de Péché 2 − 1 = 1');
        expect(await peche()).toBe(2);
        await poste.getByRole('region', { name: 'Composer' }).screenshot({ path: path.join(SORTIE, 'poste-priere-colere.png') });
        await colere.getByRole('button', { name: 'Appliqué, retirer 1 Péché' }).click();
        await expect.poll(peche).toBe(1);
        await expect(colere.getByRole('button', { name: 'Tirer à nouveau' })).toBeDisabled();
        await expect(panneau.locator('[data-risque]')).toContainText('Points de Péché : 1.', { timeout: 10_000 });

        // ── Le Sort : la tablette focalise puis lance ; le total vit sur la fiche, les tableaux se tirent au poste ──
        const energie = () => f.evaluate(id => { const s = (window as unknown as Fenetre).useSessionOSStore.getState().players.flatMap(p => p.characters).find(c => c.id === id)!.sheetData!;
            return [s.foc_sort, s.foc_dr]; }, MOLLI);
        const demanderEtOuvrir = async (champ: string, nom: string) => {
            await poste.locator('select').first().selectOption(champ);
            await poste.getByRole('button', { name: 'Demander à Molli' }).click();
            await expect(banniere).toContainText(nom, { timeout: 15_000 });
            await banniere.getByRole('button', { name: 'Lancer' }).click();
            await expect(panneau.getByRole('combobox', { name: 'Sort', exact: true })).toHaveValue('s2', { timeout: 10_000 });
        };
        await demanderEtOuvrir('focalisation', 'Focalisation');
        await expect(panneau.getByRole('button', { name: /Interrompu|Incantation Imparfaite/ })).toHaveCount(0);
        await forcerLeDe(0.25);
        await panneau.getByRole('button', { name: 'Focaliser', exact: true }).click();
        await forcerLeDe(null);
        const sort = panneau.locator('[data-suites-du-sort]');
        await expect(sort).toContainText('prêt, à lancer au prochain Round à NI 0');
        await expect(sort.locator('[data-imparfaite]')).toContainText('Le meneur tire le tableau.');
        await expect.poll(energie).toEqual(['Grande barrière', 8]);
        await panneau.locator('section[aria-label="Composer"]').screenshot({ path: path.join(SORTIE, 'tablette-focalisation.png') });
        await poste.getByRole('button', { name: 'Incantation Imparfaite…' }).click();
        await poste.getByRole('button', { name: 'Tirer le tableau' }).first().click();
        await expect(poste.locator('[data-choix-du-sort] [data-tirage-warhammer] [role="status"]')).toHaveCount(1);
        await poste.getByRole('region', { name: 'Composer' }).screenshot({ path: path.join(SORTIE, 'poste-sort.png') });
        // Un autre panneau, ouvert par une autre demande : l'énergie est toujours là (C27).
        await demanderEtOuvrir('magick', 'Langue (Magick)');
        await expect(panneau.getByRole('button', { name: 'Lancer le Sort focalisé, NI 0' })).toHaveAttribute('aria-pressed', 'true');
        await forcerLeDe(0.25);
        await panneau.getByRole('button', { name: 'Lancer', exact: true }).click();
        await forcerLeDe(null);
        await expect(sort).toContainText('Sort lancé : 4 DR de mieux que le NI 0');
        await panneau.locator('section[aria-label="Résultat"]').screenshot({ path: path.join(SORTIE, 'tablette-sort.png') });
        expect(await energie()).toEqual(['Grande barrière', 8]);
        await sort.getByRole('button', { name: 'Dépenser l’énergie' }).click();
        await expect.poll(energie).toEqual(['', 0]);
        await expect.poll(journal, { timeout: 10_000 }).toEqual(expect.arrayContaining([
            expect.stringMatching(/Sort \| Grande barrière — Focalisation 0 → 8 \/ 8, prêt au prochain Round/),
            expect.stringMatching(/Sort \| Grande barrière — Sort lancé : 4 DR de mieux que le NI 0 · DR \+4 · 2 améliorations/)]));

        // ── La carte et la fin du Round ──
        await f.evaluate(() => {
            const combat = (window as unknown as Fenetre).useCombatStore;
            combat.getState().addStatus(combat.getState().combatants.find(c => c.name === 'Garde')!.id, { name: 'Empoisonné', icon: '🤢', duration: 0 });
            combat.setState({ round: 2 });
        });
        await ouvrirLeModule(gmos, 'Combat-OS');
        await expect(f.getByRole('group', { name: 'Avantage de Molli' })).toBeVisible();
        await expect(f.getByRole('region', { name: 'Fin du Round 1' })).toContainText('Garde, Empoisonné');
        await f.screenshot({ path: path.join(SORTIE, 'combat.png') });
    } finally {
        await contexte.close();
    }
});
