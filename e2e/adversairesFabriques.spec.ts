import { test, expect } from '@playwright/test';
import AdmZip from 'adm-zip';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule } from './lancerGmOs';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useCombatStore } from '../src/modules/combat/useCombatStore';

/**
 * **Un adversaire fabriqué naît plein, et rien ne monte à 1 tout seul** — registre § 1 bis, 01/01/2027.
 *
 * Du bouton « Fabriquer des adversaires » au plateau, puis à la Galerie, avec les vrais pilotes. Un
 * adversaire Warhammer entrait à 1 Point de Blessure sur 8, « Petit », avec 1 Point de Corruption.
 *
 *   npm run build && npx playwright test e2e/adversairesFabriques.spec.ts --reporter=list
 */
type Fenetre = { useSessionOSStore: typeof useSessionOSStore; useCombatStore: typeof useCombatStore };
const SORTIE = path.resolve(process.env.GMOS_SORTIE_COMBAT ?? path.join(os.tmpdir(), 'gmos-adversaires-fabriques'));
const JEUX = [
    { fichier: 'Warhammer-2.2.0', sante: 'points_blessure', aZero: ['petit', 'points_corruption'], minimum: 8, sansMaximum: ['destin', 'resilience', 'points_corruption', 'peche'] },
    { fichier: 'Symbaroum-2.1.0', sante: 'endurance_actuelle', aZero: ['corruption_temporaire'], minimum: 7, sansMaximum: ['corruption_temporaire', 'argent', 'experience'] },
    { fichier: 'Pendragon-2.5.0', sante: 'combat_current_hp', aZero: ['identity_glory'], minimum: 12, sansMaximum: ['identity_honour'] },
];

for (const jeu of JEUX) test(`${jeu.fichier} : un adversaire fabriqué entre au combat en pleine santé`, async () => {
    const pilote = path.resolve(`Export Dirvers/corriges/${jeu.fichier}.gmos-driver`);
    test.skip(!fs.existsSync(pilote), 'le pilote manque : il vit hors de git');
    test.setTimeout(120_000);
    fs.mkdirSync(SORTIE, { recursive: true });
    const { gameDriver, sheetTemplate } = JSON.parse(new AdmZip(pilote).readAsText('state.json'));
    const g = await lancerGmOs({ semence: path.resolve('e2e/donnees/campagne-de-demo.json') });
    try {
        await attendreLHydratation(g);
        const f = g.fenetre;
        await expect(f.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 15_000 });
        await f.evaluate(({ gameDriver, sheetTemplate }) => {
            const s = (window as unknown as Fenetre).useSessionOSStore;
            s.setState({
                customGameDrivers: [gameDriver], customSheetTemplates: [sheetTemplate], entities: [],
                campaigns: [{ id: 'c-fab', name: 'Fabrique', system: gameDriver.id }], activeCampaignId: 'c-fab',
            } as never);
            (window as unknown as Fenetre).useCombatStore.setState({ combatants: [] });
        }, { gameDriver, sheetTemplate });
        await ouvrirLeModule(g, 'Combat-OS');

        const atelier = f.locator('[data-atelier-des-adversaires]');
        const ouvrirLAtelier = async () => {
            await f.getByRole('button', { name: 'Fabriquer des adversaires' }).click();
            await expect(atelier).toBeVisible();
        };
        await ouvrirLAtelier();
        await f.screenshot({ path: path.join(SORTIE, `${jeu.fichier}-atelier.png`) });
        await atelier.getByRole('button', { name: 'Envoyer au combat' }).click();

        const auCombat = await f.evaluate(() => (window as unknown as Fenetre).useCombatStore.getState().combatants
            .map(c => ({ hp: c.hp, hpMax: c.hpMax, fiche: c.sheetData as Record<string, number> })));
        expect(auCombat.length).toBeGreaterThanOrEqual(1);
        for (const c of auCombat) {
            expect(c.hp).toBeGreaterThanOrEqual(jeu.minimum);
            expect([c.hp, c.fiche[jeu.sante]]).toEqual([c.hpMax, c.hpMax]);
            for (const champ of jeu.aZero) expect(c.fiche[champ], champ).toBe(0);
        }
        // Une jauge dont le jeu ne fixe pas de maximum ne dit que son chiffre : plus de « 0 / 10 » (§ 1 bis, 01/01/2027).
        for (const champ of jeu.sansMaximum) {
            const jauge = f.locator(`[data-reglage-de-jauge="${champ}"]`).first();
            await expect(jauge, champ).toBeVisible();
            await expect(jauge, champ).not.toContainText('/');
        }
        // Sans Destin, pas de Chance : le maximum calculé vaut 0, et la carte disait « 0 / 1 ».
        if (jeu.fichier.startsWith('Warhammer')) for (const champ of ['chance', 'determination'])
            await expect(f.locator(`[data-reglage-de-jauge="${champ}"]`).first(), champ).toContainText('0 / 0');
        await f.screenshot({ path: path.join(SORTIE, `${jeu.fichier}-plateau.png`) });

        await ouvrirLAtelier();
        await atelier.getByRole('button', { name: 'Garder dans la campagne' }).click();
        const gardes = await f.evaluate(() => (window as unknown as Fenetre).useSessionOSStore.getState().entities
            .map(e => ({ hp: e.hp, maxHp: e.maxHp, sante: e.healthSystem?.data, fiche: e.sheetData as Record<string, number> })));
        expect(gardes.length).toBeGreaterThanOrEqual(1);
        for (const e of gardes) {
            expect([e.hp, e.fiche[jeu.sante]]).toEqual([e.maxHp, e.maxHp]);
            // La santé détaillée disait 10 / 10 à côté de points de vie à 20 / 20.
            expect(e.sante).toMatchObject({ current: e.maxHp, max: e.maxHp });
        }
        console.info(`  ${jeu.fichier} plateau ${auCombat.map(c => `${c.hp}/${c.hpMax}`)} ; Galerie ${gardes.map(e => `${e.hp}/${e.maxHp} ${JSON.stringify(e.sante)}`)}`);
    } finally {
        await g.fermer();
    }
});
