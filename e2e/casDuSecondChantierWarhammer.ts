import { expect, type Locator, type Page } from '@playwright/test';
import { ouvrirLeModule, ongletDeLaFiche, type GmOsLance } from './lancerGmOs';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useCombatStore } from '../src/modules/combat/useCombatStore';

/**
 * **Les ateliers 13 à 20 du « Pont des quittances »** — 01/01/2027, tâche T16 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` : Corruption, prières, magie, Focalisation,
 * silhouettes, Empoignade, combat monté et catalogue, joués avec le pilote 2.2.0. Les gestes sont ceux du cahier
 * (`outils/campagnes-de-recette/warhammer-recette.mjs`) ; `campagneDeRecetteWarhammer.spec.ts` les appelle.
 */
type Fenetre = { useSessionOSStore: typeof useSessionOSStore; useCombatStore: typeof useCombatStore };

export interface OutilsDeRecette {
    g: GmOsLance;
    f: Page;
    /** Le préfixe des identifiants du lot. */
    P: string;
    cas: (id: string, jouer: () => Promise<string | void>) => Promise<void>;
    photo: (p: Page, nom: string) => Promise<unknown>;
    panneau: () => Locator;
    ouvrir: (id: string, onglet?: string) => Promise<void>;
    choisir: (champ: string) => Promise<unknown>;
    lancer: (de: number) => Promise<void>;
    resultat: () => Promise<string>;
    aNePasDepasser: () => Promise<string>;
    opposer: (de: number, contre: number, son: number) => Promise<string>;
    suite: () => Promise<string>;
    compte: () => Promise<string>;
    ecrire: (id: string, maj: Record<string, unknown>) => Promise<void>;
    valeur: (id: string, champ: string) => Promise<unknown>;
    cible: (maj?: Record<string, unknown>) => Promise<Record<string, unknown>>;
    plateau: () => Promise<{ id: string; nom: string; hp?: number; avantage: number; etats: string[] }[]>;
    poserLePlateau: (avantages?: [number, number]) => Promise<void>;
}

const OPPOSANT = '[RECETTE] Opposant humain', LOUP = '[RECETTE] Loup';
const plat = async (l: Locator) => (await l.innerText()).replace(/\s+/g, ' ');

export async function jouerAuPoste(o: OutilsDeRecette): Promise<void> {
    const { g, f, P, cas, photo, panneau, ouvrir, choisir, lancer, resultat, ecrire, valeur, cible, plateau } = o;
    const JET = `${P}pj-jet`, COMBAT = `${P}pj-combat`, RESERVES = `${P}pj-reserves`, SORCIER = `${P}pj-sorcier`, PRETRESSE = `${P}pj-pretresse`, CAVALIER = `${P}pj-cavalier`;
    const nombre = async (id: string, champ: string) => Number(await valeur(id, champ));
    const vider = () => f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().clearCombatants());
    const ajouter = (nom: string, id: string, pnj = false) => f.evaluate(({ nom, id, pnj }) => (window as unknown as Fenetre).useCombatStore.getState()
        .addCombatant({ name: nom, init: 20, statuses: [], faction: pnj ? 'enemy' : 'player', isPlayer: !pnj, [pnj ? 'sourceEntityId' : 'sourcePlayerId']: id, hp: 12, hpMax: 12 } as never), { nom, id, pnj });
    const surLePlateau = async (nom: string) => (await plateau()).find(c => c.nom === nom)!;
    const face = async (label: string, sonTest = 'corps_a_corps_base') => {
        await panneau().getByLabel('Test opposé à').selectOption({ label });
        await panneau().getByLabel('Son Test').selectOption(sonTest);
    };
    /** Les deux dés saisis, l'adversaire déjà choisi. */
    const desSaisis = async (de: number, son: number) => {
        await lancer(de);
        await panneau().getByRole('button', { name: 'Saisir le dé' }).click();
        await panneau().getByLabel(/^Dé de /).fill(String(son));
        await panneau().getByRole('button', { name: 'Poser' }).click();
    };

    // ── 13 : la Corruption ──
    await vider();
    const ame = () => panneau().locator('[data-corruption-warhammer]');
    const testDeLAme = async (de: number) => {
        await ame().getByLabel(/Dé déjà lancé/).fill(String(de));
        await ame().getByRole('button', { name: 'Lancer le Test' }).click();
    };
    const corrompre = async (points: number) => { await ecrire(RESERVES, { points_corruption: points, mutation: '', resilience: 2, determination: 1 }); await ouvrir(RESERVES); };
    await cas('COR-01', async () => {
        await corrompre(0); await expect(ame()).toContainText('Seuil 6');
        await ame().getByRole('button', { name: /^Modérée/ }).click(); await testDeLAme(30);
        await expect(ame().locator('[data-points-gagnes]')).toContainText('0 → 1'); expect(await nombre(RESERVES, 'points_corruption')).toBe(0);
        await ame().getByRole('button', { name: 'Inscrire 1 point' }).click(); await expect.poll(() => nombre(RESERVES, 'points_corruption')).toBe(1);
        await expect(ame().getByRole('group', { name: 'Exposition' })).toBeVisible();
    });
    await cas('COR-02', async () => {
        await corrompre(6); await ame().getByRole('button', { name: /^Modérée/ }).click(); await testDeLAme(30);
        await ame().getByRole('button', { name: 'Inscrire 1 point' }).click(); await expect.poll(() => nombre(RESERVES, 'points_corruption')).toBe(7);
        await testDeLAme(72); await ame().getByRole('button', { name: 'Passer à la mutation' }).click();
        await ame().getByRole('button', { name: 'Tirer la mutation' }).click();
        await expect(ame().locator('[data-perte]')).toHaveText('Points de Corruption 7 − 3 = 4');
        expect([await nombre(RESERVES, 'points_corruption'), await valeur(RESERVES, 'mutation')]).toEqual([7, '']);
        await photo(f, '20-corruption');
        await ame().getByRole('button', { name: 'Inscrire sur la fiche' }).click(); await expect.poll(() => nombre(RESERVES, 'points_corruption')).toBe(4);
        const ecrite = String(await valeur(RESERVES, 'mutation')); expect(ecrite).toMatch(/^(Corps|Esprit) · \S/); return ecrite;
    });
    await cas('COR-03', async () => {
        await corrompre(7); await ame().getByRole('button', { name: /^Contenir la Corruption/ }).click(); await testDeLAme(72);
        await ame().getByRole('button', { name: /^Je te renie/ }).click(); await ame().getByRole('button', { name: 'Le perdre' }).click();
        await expect.poll(() => nombre(RESERVES, 'resilience')).toBe(1);
        expect([await nombre(RESERVES, 'points_corruption'), await valeur(RESERVES, 'mutation')]).toEqual([7, '']);
    });
    await cas('COR-04', async () => {
        await corrompre(2); await choisir('capacite_combat'); await lancer(81);
        const pacte = panneau().locator('[data-sombre-pacte]'); await expect(pacte).toContainText('Corruption 2 → 3');
        await pacte.getByRole('button', { name: 'Accepter le pacte' }).click(); await expect.poll(() => nombre(RESERVES, 'points_corruption')).toBe(3);
        return resultat();
    });
    await cas('COR-05', async () => {
        await corrompre(3); await ame().getByRole('button', { name: /^Sombres murmures/ }).click(); await expect.poll(() => nombre(RESERVES, 'points_corruption')).toBe(2);
        await ame().getByRole('button', { name: 'Absolution…' }).click(); await ame().getByRole('button', { name: 'Points retirés : plus' }).click();
        await ame().getByRole('button', { name: 'Absoudre' }).click(); await expect.poll(() => nombre(RESERVES, 'points_corruption')).toBe(0);
        await corrompre(0);
    });

    // ── 14 : les prières ──
    const exaucee = () => panneau().locator('[data-suites-de-la-priere]');
    const prier = async (peche: number, ligne: string, de: number) => {
        await ecrire(PRETRESSE, { peche }); await ouvrir(PRETRESSE); await choisir('competence_libre_1');
        await panneau().getByRole('combobox', { name: 'Prière', exact: true }).selectOption(ligne); await lancer(de);
    };
    await cas('PRI-01', async () => {
        await prier(2, 'sort_1', 13); await expect(exaucee()).toContainText('la prière est exaucée');
        await expect(exaucee().getByRole('button', { name: /^Durée : une de plus/ })).toHaveCount(0);
        await exaucee().getByRole('button', { name: /^Portée : une de plus/ }).click(); await exaucee().getByRole('button', { name: /^Cibles : une de plus/ }).click();
        await expect(exaucee()).toContainText('6 mètres'); await expect(exaucee().locator('[data-colere]')).toHaveCount(0); return (await plat(exaucee())).slice(0, 200);
    });
    await cas('PRI-02', async () => {
        await prier(2, 'sort_2', 13); await exaucee().getByRole('button', { name: /^Portée : une de plus/ }).click();
        await expect(exaucee()).toContainText('(Sociabilité) mètres × 2');
    });
    await cas('PRI-03', async () => {
        await prier(2, 'sort_1', 41); await expect(exaucee()).toContainText('la prière est exaucée');
        await exaucee().getByRole('button', { name: 'Tirer la Colère' }).click();
        const colere = exaucee().locator('[data-colere]'); await expect(colere).toContainText('Points de Péché 2 − 1 = 1'); expect(await nombre(PRETRESSE, 'peche')).toBe(2);
        await photo(f, '21-colere');
        await colere.getByRole('button', { name: 'Appliqué, retirer 1 Péché' }).click(); await expect.poll(() => nombre(PRETRESSE, 'peche')).toBe(1);
        await expect(colere.getByRole('button', { name: 'Tirer à nouveau' })).toBeDisabled(); return plat(colere.getByRole('status').first());
    });
    await cas('PRI-04', async () => {
        await prier(0, 'sort_1', 30); await expect(exaucee()).toContainText('exaucée'); await expect(exaucee().locator('[data-colere]')).toHaveCount(0);
        await lancer(88); await expect(exaucee().locator('[data-colere]')).toContainText('Maladresse'); await ecrire(PRETRESSE, { peche: 2 });
    });

    // ── 15 : l'Incantation ──
    const sort = () => panneau().locator('[data-suites-du-sort]');
    const incanter = async (ligne = 'sort_1') => {
        await ouvrir(SORCIER); await choisir('competence_libre_1'); await panneau().getByRole('combobox', { name: 'Sort', exact: true }).selectOption(ligne);
    };
    await ecrire(SORCIER, { focalisation_sort: '', focalisation_dr: 0 });
    await cas('MAG-01', async () => {
        await incanter(); await expect(panneau().locator('[data-faits-du-sort]')).toContainText('NI 4'); await lancer(13);
        await expect(sort()).toContainText('2 DR de mieux que le NI 4'); await sort().getByRole('button', { name: /^Portée : une de plus/ }).click();
        await expect(sort().getByRole('button', { name: /^Portée : une de plus/ })).toBeDisabled(); await photo(f, '22-sort');
    });
    await cas('MAG-02', async () => {
        await lancer(51); expect(await resultat()).toContain('DR +2'); await expect(sort().locator('[data-imparfaite]')).toHaveCount(0);
        await expect(sort().getByRole('button', { name: /une de plus/ })).toHaveCount(0); const dit = await plat(sort()); expect(dit).not.toContain('Sort lancé'); return dit;
    });
    await cas('MAG-03', async () => {
        await ecrire(SORCIER, { corps: 1 }); await incanter(); await expect(panneau().getByRole('group', { name: 'Pénalité de DR' })).toContainText('−1');
        await lancer(13); expect(await resultat()).toContain('DR +5');
        await panneau().getByRole('button', { name: 'Pénalité de DR : moins' }).click(); await lancer(13); expect(await resultat()).toContain('DR +6');
        await ecrire(SORCIER, { corps: 0 });
    });
    await cas('MAG-04', async () => {
        await incanter(); await lancer(33); const choix = sort().getByRole('group', { name: 'Incantation Critique' });
        await expect(choix.getByRole('button')).toHaveCount(3); await choix.getByRole('button', { name: /^Force inéluctable/ }).click();
        await expect(choix.getByRole('button', { name: /^Force inéluctable/ })).toHaveAttribute('aria-pressed', 'true');
        await expect(sort().locator('[data-imparfaite]')).toContainText('Incantation Imparfaite Mineure');
        await sort().getByRole('button', { name: 'Tirer le tableau' }).click(); await expect(sort().locator('[data-imparfaite] [role="status"]')).toBeVisible();
        return plat(sort().locator('[data-imparfaite] [role="status"]'));
    });
    await cas('MAG-05', async () => {
        const lus: string[] = [];
        for (const coche of [null, 'Influence corruptrice proche', 'Composant (4 pistoles)']) {
            if (coche) await panneau().getByLabel(coche, { exact: true }).check();
            await lancer(88); lus.push((await plat(sort().locator('[data-imparfaite]'))).match(/Imparfaite (Mineure|Majeure)/i)![1].toLowerCase());
        }
        expect(lus).toEqual(['mineure', 'majeure', 'mineure']); await expect(sort()).toContainText('Composant consumé, 4 pistoles'); return lus.join(', ');
    });
    await cas('MAG-06', async () => {
        await incanter(); await panneau().getByLabel('Depuis le grimoire (NI × 2)', { exact: true }).check();
        await expect(panneau().getByRole('button', { name: 'Lancer maintenant, NI 8' })).toBeVisible(); await lancer(13);
        await expect(sort().getByRole('button', { name: /une de plus/ })).toHaveCount(0); const dit = await plat(sort()); expect(dit).not.toContain('Sort lancé'); return dit;
    });
    await cas('MAG-07', async () => {
        await incanter(); await o.opposer(13, 55, 34); await expect(sort()).toContainText('Sort lancé'); const part = await plat(sort());
        await o.opposer(42, 55, 13); await expect(sort()).toContainText(/dissip/i); return `${part.slice(0, 90)} / ${(await plat(sort())).slice(0, 90)}`;
    });
    const degats = () => panneau().locator('[data-projectile-warhammer]');
    await cas('MAG-08', async () => {
        await o.poserLePlateau(); await incanter(); await lancer(13); await degats().getByLabel('Cible du Sort').selectOption({ label: OPPOSANT });
        await expect(degats().locator('[data-zone-warhammer]')).toHaveText('Bras droit'); await expect(degats().locator('[data-calcul-warhammer]')).toContainText('Points de Blessure perdus10');
        expect((await cible()).points_blessure).toBe(12); await photo(f, '23-projectile');
        await degats().getByRole('button', { name: 'Porter le coup' }).click(); await expect.poll(async () => (await cible()).points_blessure).toBe(2);
        return plat(degats().locator('[data-calcul-warhammer]'));
    });
    await cas('MAG-09', async () => {
        await o.poserLePlateau(); await incanter('sort_3'); await lancer(13); await degats().getByLabel('Cible du Sort').selectOption({ label: OPPOSANT });
        const contact = degats().locator('[data-contact-du-sort]'); await expect(contact).toContainText('doit toucher'); await expect(degats().locator('[data-calcul-warhammer]')).toHaveCount(0);
        await contact.getByLabel(/Dé déjà lancé/).fill('23'); await contact.getByRole('button', { name: 'Déjà touché' }).click();
        await expect(degats().locator('[data-calcul-warhammer]')).toContainText('Points de Blessure perdus7'); return plat(degats().locator('[data-calcul-warhammer]'));
    });

    // ── 16 : la Focalisation ──
    await vider();
    const total = () => panneau().locator('[data-focalisation] [data-total]');
    const energie = async () => [await valeur(SORCIER, 'focalisation_sort'), await nombre(SORCIER, 'focalisation_dr')];
    const focaliser = async (de: number, depart = 0) => {
        await ecrire(SORCIER, { focalisation_sort: depart ? 'Attaques en chaîne' : '', focalisation_dr: depart });
        await ouvrir(SORCIER); await choisir('competence_libre_2'); await panneau().getByRole('combobox', { name: 'Sort', exact: true }).selectOption('sort_2');
        await panneau().getByRole('region', { name: 'Préparer' }).getByLabel(/Dé déjà lancé/).fill(String(de)); await panneau().getByRole('button', { name: 'Focaliser', exact: true }).click();
    };
    await cas('FOC-01', async () => { await focaliser(24); await expect(total()).toHaveText('3 / 6'); await expect.poll(energie).toEqual(['Attaques en chaîne', 3]); await photo(f, '24-focalisation'); });
    await cas('FOC-04', async () => {
        await focaliser(24); await expect(total()).toHaveText('3 / 6'); await panneau().getByRole('button', { name: 'Interrompu…' }).click();
        const calme = panneau().getByRole('region', { name: 'Focalisation interrompue' }); await expect(calme).toContainText('Calme Difficile, 25');
        await calme.getByLabel(/Dé déjà lancé/).fill('72'); await calme.getByRole('button', { name: 'Tester le Calme' }).click();
        await expect(calme).toContainText('Incantation Imparfaite Mineure'); expect(await energie()).toEqual(['Attaques en chaîne', 3]);
        await calme.getByRole('button', { name: /^Perdre l’énergie/ }).click(); await expect.poll(async () => (await energie())[1]).toBe(0);
    });
    await cas('FOC-02', async () => { await focaliser(33); await expect(sort()).toContainText('prêt, à lancer au prochain Round à NI 0'); await expect(sort().locator('[data-imparfaite]')).toContainText('Mineure'); });
    await cas('FOC-03', async () => {
        await focaliser(90); await expect(sort().locator('[data-imparfaite]')).toContainText('Majeure');
        await focaliser(72); await expect(sort().locator('[data-total-focalise]')).toHaveText('0 → 0 / 6'); await expect(sort().locator('[data-imparfaite]')).toHaveCount(0);
    });
    await cas('FOC-05', async () => {
        await ecrire(SORCIER, { focalisation_sort: 'Attaques en chaîne', focalisation_dr: 6 }); await incanter('sort_2');
        await expect(panneau().getByRole('button', { name: 'Lancer le Sort focalisé, NI 0' })).toHaveAttribute('aria-pressed', 'true');
        await lancer(51); await expect(sort()).toContainText('Sort lancé'); expect((await energie())[1]).toBe(6);
        await sort().getByRole('button', { name: 'Dépenser l’énergie' }).click(); await expect.poll(energie).toEqual(['', 0]);
    });
    await cas('FOC-07', async () => {
        await ajouter('[RECETTE] SORCIER', SORCIER);
        await f.evaluate(() => { const c = (window as unknown as Fenetre).useCombatStore.getState(); c.reglerLAvantage(c.combatants[0].id, 2); });
        await incanter(); const langue = await o.aNePasDepasser(); expect(langue).toContain('94');
        await choisir('competence_libre_2'); const focalisation = await o.aNePasDepasser(); expect(focalisation).toMatch(/^58/); return `${langue} / ${focalisation}`;
    });

    // ── 17 : les silhouettes ──
    await cas('SIL-01', async () => {
        await vider(); await ajouter('[RECETTE] COMBAT', COMBAT); await ajouter(LOUP, `${P}pnj-loup`, true);
        await ouvrir(COMBAT); await choisir('corps_a_corps_base'); await face(LOUP); await desSaisis(23, 64);
        await expect(panneau().locator('[data-zone-warhammer]')).toHaveText('Patte avant droite'); await photo(f, '25-silhouette'); return o.compte();
    });
    const silhouette = (cle: string) => panneau().getByRole('combobox', { name: 'Silhouette' }).selectOption(cle);
    await cas('SIL-02', async () => {
        await silhouette('serpent'); await expect(panneau().locator('[data-zone-warhammer]')).toHaveText('Corps');
        await silhouette('araignee'); await expect(panneau().locator('[data-zone-warhammer]')).toHaveText('Pattes');
        expect(await f.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.getState().entities.find(e => e.id === id)!.sheetData!.silhouette, `${P}pnj-loup`)).toBe('Quadrupède');
    });
    await cas('SIL-03', async () => {
        await silhouette('oiseau'); await expect(panneau().locator('[data-zone-warhammer]')).toHaveText(/^Aile/);
        await lancer(22); await panneau().getByRole('button', { name: 'Saisir le dé' }).click(); await panneau().getByLabel(/^Dé de /).fill('64'); await panneau().getByRole('button', { name: 'Poser' }).click();
        await silhouette('oiseau'); await panneau().getByLabel('Changer la zone').selectOption('brasDroit');
        await panneau().getByRole('button', { name: 'Tirer la Blessure critique' }).first().click();
        const lu = panneau().locator('[data-tirage-warhammer] [role="status"]').first(); await expect(lu).toContainText('Aile droite'); return plat(lu);
    });

    // ── 18 : l'Empoignade ──
    const preparer = async (qui: string, contre: string) => { await ouvrir(qui); await choisir('corps_a_corps_base'); await face(contre); };
    const suites = () => panneau().locator('[data-suites-de-la-force]');
    const forceContreForce = async () => { await panneau().getByRole('button', { name: /^Force contre Force/ }).click(); await desSaisis(18, 47); await expect(suites()).toContainText('sans armure'); };
    await cas('EMP-01', async () => {
        await o.poserLePlateau(); await preparer(COMBAT, OPPOSANT); await panneau().getByRole('button', { name: /^Empoigner/ }).click(); await desSaisis(23, 64);
        await expect(panneau().locator('[data-empoignade-gagnee]')).toContainText(`${OPPOSANT} : Empêtré 0 → 1`);
        await panneau().getByRole('button', { name: 'Empoigner', exact: true }).click(); await expect(panneau().getByText('L’Empoignade est posée.')).toBeVisible();
        const lui = await surLePlateau(OPPOSANT); expect([lui.hp, lui.etats, (await surLePlateau('[RECETTE] COMBAT')).avantage]).toEqual([12, ['Empêtré'], 1]);
        await expect(panneau().locator('[data-empoignade-en-cours]')).toBeVisible();
    });
    await cas('EMP-02', async () => {
        await forceContreForce(); await photo(f, '26-empoignade'); const dit = await plat(suites());
        const dr = Number(dit.match(/DR (\d+) =/)![1]); await suites().getByRole('button', { name: 'Appliquer', exact: true }).click();
        await expect.poll(async () => (await surLePlateau(OPPOSANT)).hp).toBe(12 - dr); expect((await cible()).points_blessure).toBe(12 - dr); return dit.slice(0, 200);
    });
    await cas('EMP-03', async () => {
        await ouvrir(COMBAT); await forceContreForce(); const avant = (await surLePlateau(OPPOSANT)).hp;
        await expect(suites().getByRole('radio', { name: /^Se défaire/ })).toBeDisabled(); await suites().getByRole('radio', { name: /^Empêtrer davantage/ }).check();
        await suites().getByRole('button', { name: 'Appliquer', exact: true }).click(); await expect(suites()).toContainText('Empêtré 1 → 2'); expect((await surLePlateau(OPPOSANT)).hp).toBe(avant);
    });
    await cas('EMP-05', async () => {
        await ajouter('[RECETTE] JET', JET); await preparer(JET, OPPOSANT);
        const moins = panneau().getByRole('button', { name: /^Empoigné, le moins d’Avantage/ }); await expect(moins).toHaveAttribute('aria-pressed', 'true'); await expect(moins).toContainText('20');
        const avec = await o.aNePasDepasser(); await moins.click(); const sans = await o.aNePasDepasser(); expect([avec.includes('75'), sans.startsWith('55')]).toEqual([true, true]);
        await face('[RECETTE] COMBAT'); const plus = panneau().getByRole('button', { name: /^Empoigné, le plus d’Avantage/ }); await expect(plus).toContainText('10'); return `${avec} / ${sans}`;
    });
    await cas('EMP-04', async () => {
        await ouvrir(COMBAT); await panneau().getByRole('button', { name: /^Rompre l’Empoignade/ }).click(); await expect(panneau()).toContainText('aucun Test');
        await expect(panneau().locator('[data-empoignade-en-cours]')).toHaveCount(0);
    });
    const auCombat = async (nom: string) => { await f.keyboard.press('Escape'); await ouvrirLeModule(g, 'Combat-OS'); const c = f.locator('[data-combattant]').filter({ hasText: nom }).first(); await expect(c).toBeVisible({ timeout: 15_000 }); return c; };
    await cas('EMP-06', async () => {
        await o.poserLePlateau(); await preparer(COMBAT, OPPOSANT); await panneau().getByRole('button', { name: /^Empoigner/ }).click(); await desSaisis(23, 64); await panneau().getByRole('button', { name: 'Empoigner', exact: true }).click();
        const carte = await auCombat(OPPOSANT); await expect(carte.locator('[data-empoigne]')).toBeVisible(); await carte.getByRole('button', { name: 'Fin de l’Empoignade' }).click();
        await expect(f.locator('[data-empoigne]')).toHaveCount(0); expect((await surLePlateau(OPPOSANT)).etats).toEqual(['Empêtré']);
    });

    // ── 19 : le combat monté ──
    const enSelle = async (nom: string, force?: string) => {
        const carte = await auCombat(nom); await carte.getByRole('button', { name: 'À cheval' }).click();
        if (force) { await carte.getByLabel('Force de la monture').fill(force); await carte.getByLabel('Force de la monture').press('Enter'); }
    };
    const cavalcade = async () => { await o.poserLePlateau(); await ajouter('[RECETTE] CAVALIER', CAVALIER); };
    await cas('MON-01', async () => {
        await cavalcade(); await enSelle('[RECETTE] CAVALIER', '45'); await preparer(CAVALIER, OPPOSANT);
        const plusPetit = panneau().getByRole('button', { name: /^Cible plus petite que la monture/ }); await expect(plusPetit).toHaveAttribute('aria-pressed', 'true');
        const avec = await o.aNePasDepasser(); await plusPetit.click(); const sans = await o.aNePasDepasser(); expect([avec.includes('75'), sans.startsWith('55')]).toEqual([true, true]); await plusPetit.click(); return `${avec} / ${sans}`;
    });
    await cas('MON-02', async () => {
        await panneau().getByRole('button', { name: /^Charge : Force de la monture/ }).click(); await desSaisis(23, 64);
        await expect(panneau().locator('[data-calcul-warhammer]')).toContainText('Bonus de Force de la monture 4'); await expect(panneau().locator('[data-taille-a-la-main]')).toBeVisible(); await photo(f, '27-charge'); return o.compte();
    });
    await cas('MON-03', async () => {
        await cavalcade(); await ajouter('[RECETTE] JET', JET); await enSelle(OPPOSANT); await preparer(JET, OPPOSANT);
        const malus = panneau().getByRole('button', { name: /^Plus petit que la monture/ }); await expect(malus).toContainText('10'); expect(await o.aNePasDepasser()).toContain('45');
        await panneau().getByRole('group', { name: 'Viser' }).getByRole('button', { name: /^La monture/ }).click(); await expect(malus).toHaveCount(0); expect(await o.aNePasDepasser()).toMatch(/^55/);
        await desSaisis(23, 64); await expect(panneau().locator('[data-zone-warhammer]')).toHaveText('Patte avant droite');
    });
    await cas('MON-04', async () => {
        await cavalcade(); await enSelle('[RECETTE] CAVALIER'); await ouvrir(CAVALIER); await choisir('esquive'); await face(OPPOSANT);
        const genee = panneau().getByRole('button', { name: /^Esquive à cheval/ }); await expect(genee).toContainText('20'); const sans = await o.aNePasDepasser();
        await ecrire(CAVALIER, { talent_1: 'Acrobaties équestres', talent_1_niveau: 1 }); await expect(genee).toHaveCount(0); const avec = await o.aNePasDepasser();
        await ecrire(CAVALIER, { talent_1: '', talent_1_niveau: 0 }); return `${sans} / ${avec}`;
    });
    await vider();

    // ── 20 : le catalogue, sur le Formulaire ──
    const ligne = (k: number) => f.locator(`[data-champ-du-referentiel="sort_${k}"]`);
    const sauver = () => f.getByRole('button', { name: 'Sauvegarder', exact: true }).click();
    await cas('CAT-01', async () => {
        await ouvrir(SORCIER, 'Formulaire'); await expect(ligne(4).locator('datalist option')).toHaveCount(213, { timeout: 15_000 });
        await ligne(4).locator('input').fill('Attaques en chaîne'); await expect(f.locator('#sort_4_effets')).toHaveValue(/^Projectile magique, Dégâts \+4.*\(p\. 243\)$/); await sauver();
        await expect.poll(() => nombre(SORCIER, 'sort_4_ni')).toBe(6); return [await valeur(SORCIER, 'sort_4_portee'), await valeur(SORCIER, 'sort_4_cible'), await valeur(SORCIER, 'sort_4_duree')].join(' · ');
    });
    await cas('CAT-02', async () => {
        await f.locator('#sort_5_effets').fill('Ma note'); await ligne(5).locator('input').fill('Carreau');
        const remplir = ligne(5).getByRole('button', { name: /^Remplir la ligne/ }); await expect(remplir).toHaveCount(1); await expect(f.locator('#sort_5_effets')).toHaveValue('Ma note');
        await remplir.click(); await expect(f.locator('#sort_5_effets')).toHaveValue(/^Projectile magique/); await expect(f.locator('#sort_5_ni')).toHaveValue('4');
    });
    await cas('CAT-03', async () => {
        await ligne(6).locator('input').fill('Enchevêtrement'); const choix = ligne(6).getByRole('button', { name: /^Remplir la ligne/ }); await expect(choix).toHaveCount(2); await expect(f.locator('#sort_6_effets')).toHaveValue('');
        const noms = await choix.allInnerTexts(); await photo(f, '28-catalogue'); await choix.filter({ hasText: /Arcane/ }).click(); await expect(f.locator('#sort_6_ni')).toHaveValue('3'); return noms.join(' / ');
    });
    await cas('CAT-04', async () => {
        await ligne(7).locator('input').fill('Lueur des quittances'); await f.locator('#sort_7_ni').fill('2'); await sauver(); await expect.poll(() => nombre(SORCIER, 'sort_7_ni')).toBe(2);
        await incanter('sort_7'); await expect(panneau().getByRole('button', { name: 'Lancer maintenant, NI 2' })).toBeVisible(); await lancer(51); await expect(sort()).toContainText('Sort lancé');
    });
    // FOC-06 se relit après le redémarrage de l'essai.
    await ecrire(SORCIER, { focalisation_sort: 'Attaques en chaîne', focalisation_dr: 3 });
}

/** Une tablette simulée, liée à un personnage du lot ; le meneur reste au poste. */
export type SurUneTablette = (appareil: string, nom: RegExp, faire: (t: Page, panneau: Locator) => Promise<void>) => Promise<void>;

/** Le dé de la tablette : sa dizaine, puis ses unités. */
const forcerLeDe = (t: Page, de: number) => t.evaluate(des => { const file = [...des]; Math.random = () => file.shift() ?? 0.25; }, [Math.floor(de / 10) / 10 + 0.01, (de % 10) / 10 + 0.01]);

export async function jouerSurLaTablette(o: OutilsDeRecette, surUneTablette: SurUneTablette): Promise<void> {
    const { f, P, cas, photo, panneau, ouvrir, choisir, valeur } = o;
    const SORCIER = `${P}pj-sorcier`, PRETRESSE = `${P}pj-pretresse`, RESERVES = `${P}pj-reserves`;
    await cas('PRI-05', () => surUneTablette('recette-warhammer-pretresse', /\[RECETTE\] PRÊTRESSE/, async (t, p) => {
        await o.ecrire(PRETRESSE, { peche: 2 }); await ouvrir(PRETRESSE); await choisir('competence_libre_1'); await panneau().getByRole('button', { name: /^Demander à/ }).click();
        const banniere = t.getByRole('region', { name: 'Le meneur te demande un jet' }); await expect(banniere).toContainText('Prière', { timeout: 15_000 }); await banniere.getByRole('button', { name: 'Lancer' }).tap();
        await expect(p.getByRole('combobox', { name: 'Prière', exact: true })).toHaveValue('sort_1', { timeout: 10_000 }); await forcerLeDe(t, 41); await p.getByRole('button', { name: 'Lancer', exact: true }).tap();
        await expect(p.locator('[data-colere]')).toContainText('Le meneur tire le tableau.'); await expect(p.getByRole('button', { name: /Tirer/ })).toHaveCount(0); await photo(t, '30-tablette-priere');
        await panneau().getByRole('button', { name: 'Colère des dieux…' }).click(); const colere = panneau().locator('[data-choix-de-la-priere] [data-colere]');
        await colere.getByRole('button', { name: 'Tirer la Colère' }).click(); await expect(colere).toContainText('Points de Péché 2 − 1 = 1'); expect(Number(await valeur(PRETRESSE, 'peche'))).toBe(2);
    }));
    await cas('CAT-05', () => surUneTablette('recette-warhammer-sorcier', /\[RECETTE\] SORCIER/, async t => {
        await ongletDeLaFiche(t, 'Vue synthétique'); const ligne = t.locator('[data-champ-du-referentiel="sort_8"]'); await expect(ligne.locator('datalist option')).toHaveCount(213, { timeout: 15_000 });
        await ligne.locator('input').fill('Fléchette');
        await expect.poll(async () => [await valeur(SORCIER, 'sort_8'), await valeur(SORCIER, 'sort_8_cible'), await valeur(SORCIER, 'sort_8_effets')], { timeout: 10_000 })
            .toEqual(['Fléchette', '1', expect.stringMatching(/^Projectile magique, Dégâts \+0/)]); await ligne.scrollIntoViewIfNeeded(); await photo(t, '31-tablette-catalogue');
    }));
    // Hors du cahier : le pacte accepté par le joueur lui-même, avec le vrai pilote.
    await cas('TABLETTE-PACTE', () => surUneTablette('recette-warhammer-reserves', /\[RECETTE\] RÉSERVES/, async (t, p) => {
        await o.ecrire(RESERVES, { points_corruption: 2 }); await expect(t.locator('[data-corruption-du-joueur] [data-points]').first()).toHaveText('2', { timeout: 10_000 });
        await p.locator('select').first().selectOption('capacite_combat'); await forcerLeDe(t, 81); await p.getByRole('button', { name: 'Lancer', exact: true }).tap();
        await p.locator('[data-sombre-pacte]').getByRole('button', { name: 'Accepter le pacte' }).tap(); await expect.poll(async () => Number(await valeur(RESERVES, 'points_corruption')), { timeout: 10_000 }).toBe(3);
        await o.ecrire(RESERVES, { points_corruption: 0 });
    }));
    await f.keyboard.press('Escape');
}
