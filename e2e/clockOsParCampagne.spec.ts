import { test, expect, type Page } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lancerGmOs, attendreLHydratation, ouvrirLeModule, type GmOsLance } from './lancerGmOs';
import type { useSessionOSStore } from '../src/modules/session/useSessionOSStore';
import type { useClockStore } from '../src/store/useClockStore';

/**
 * **Clock-OS voyage avec la campagne — de bout en bout** — T9 du chantier
 * (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350), C1 et C3.
 *
 * Deux campagnes dans un profil jetable (la campagne de démonstration et une seconde, fictive), une
 * jauge publique dans chacune. Changer de campagne : l'écran du meneur et la tablette d'un joueur
 * ne montrent que la jauge de la campagne ouverte ; revenir : la première revient.
 *
 * ⚠️ **Le Player Hub d'une instance d'essai ne reçoit pas l'état du meneur**
 * (`viderLePlayerHub.spec.ts`) : on lit la **tablette**, qui reçoit le même envoi
 * (`segmentDesHorloges`) par le serveur de synchronisation.
 *
 *   npm run build
 *   npx playwright test e2e/clockOsParCampagne.spec.ts
 */

const ICI = path.dirname(fileURLToPath(import.meta.url));
const DEMO = path.join(ICI, 'donnees', 'campagne-de-demo.json');
const SECONDE = 'campagne-e2e-seconde';

type Fenetre = { useSessionOSStore: typeof useSessionOSStore; useClockStore: typeof useClockStore };

test.use({ channel: 'msedge', viewport: { width: 820, height: 1180 }, serviceWorkers: 'block' });

const jaugePublique = (nom: string) => ({ id: `jauge-${nom}`, name: nom, totalSegments: 6, filledSegments: 2, vueParLesJoueurs: true });

/** Les noms des jauges qu'une fenêtre tient dans son Clock-OS. */
const jaugesDe = (page: Page) => page.evaluate(() =>
    ((window as unknown as Partial<Fenetre>).useClockStore?.getState().tensions ?? []).map(j => j.name));

test('changer de campagne change les jauges du meneur et de la tablette, revenir les rend', async ({ context }) => {
    const gmos: GmOsLance = await lancerGmOs({ semence: DEMO });
    const tablette = await context.newPage();
    try {
        await attendreLHydratation(gmos);
        await expect(gmos.fenetre.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 20_000 });

        // Une seconde campagne, du même jeu ; une séance en cours dans la première.
        const premiere = await gmos.fenetre.evaluate(seconde => {
            const w = window as unknown as Fenetre;
            const s = w.useSessionOSStore.getState();
            const ouverte = s.campaigns.find(c => c.id === s.activeCampaignId)!;
            w.useSessionOSStore.setState({
                campaigns: [...s.campaigns, { ...ouverte, id: seconde, name: 'La seconde expédition' }],
                sessions: s.sessions.map(seance => ({ ...seance, status: seance.id === 'demo-seance-2' ? 'active' : 'done' })),
            });
            return ouverte.id;
        }, SECONDE);

        // L'horloge d'aujourd'hui revient à la campagne ouverte (C8, T3), puis on y pose une jauge publique.
        await expect.poll(() => gmos.fenetre.evaluate(() =>
            (window as unknown as Fenetre).useClockStore.getState().campagneDeLHorloge)).toBe(premiere);
        await gmos.fenetre.evaluate(jauge => {
            (window as unknown as Fenetre).useClockStore.setState({ tensions: [jauge] });
        }, jaugePublique('Alerte de la station'));

        const adresse = `http://127.0.0.1:${gmos.ports.sync}/`;
        await tablette.goto(`${adresse}?window=tablet&sync=${gmos.ports.sync}`);
        await expect(tablette.getByRole('button', { name: /Nel Varga/ })).toBeVisible({ timeout: 20_000 });
        await expect.poll(() => jaugesDe(tablette), { timeout: 15_000 }).toEqual(['Alerte de la station']);

        // ── Ouvrir la seconde campagne : elle démarre aux réglages d'usine.
        await gmos.fenetre.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.setState({ activeCampaignId: id }), SECONDE);
        await expect.poll(() => jaugesDe(gmos.fenetre)).toEqual([]);
        await expect.poll(() => jaugesDe(tablette), { timeout: 15_000, message: 'la tablette garde la jauge de l’autre campagne' }).toEqual([]);

        await gmos.fenetre.evaluate(jauge => {
            (window as unknown as Fenetre).useClockStore.setState({ tensions: [jauge] });
        }, jaugePublique('Réserves d’oxygène'));
        await expect.poll(() => jaugesDe(tablette), { timeout: 15_000 }).toEqual(['Réserves d’oxygène']);

        // ── Revenir : la première jauge revient, à l'écran du meneur et sur la tablette.
        await gmos.fenetre.evaluate(id => (window as unknown as Fenetre).useSessionOSStore.setState({ activeCampaignId: id }), premiere);
        await expect.poll(() => jaugesDe(gmos.fenetre)).toEqual(['Alerte de la station']);
        await expect.poll(() => jaugesDe(tablette), { timeout: 15_000 }).toEqual(['Alerte de la station']);

        // La seconde est rangée, pas perdue ; et l'écran de Clock-OS montre la jauge revenue.
        expect(await gmos.fenetre.evaluate(id =>
            (window as unknown as Fenetre).useClockStore.getState().parCampagne[id]?.tensions.map(j => j.name), SECONDE))
            .toEqual(['Réserves d’oxygène']);
        await ouvrirLeModule(gmos, 'Horloge & Temps');
        await expect(gmos.fenetre.getByText('Alerte de la station').first()).toBeVisible({ timeout: 15_000 });
        await expect(gmos.fenetre.getByText('Réserves d’oxygène')).toHaveCount(0);
    } finally {
        await tablette.close().catch(() => undefined);
        await gmos.fermer();
    }
});
