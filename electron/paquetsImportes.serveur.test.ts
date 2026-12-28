import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import fs from 'fs-extra';
import os from 'node:os';

/**
 * **Ce que le serveur des tablettes livre d'un paquet importé** — § 381, T3.
 * L'image, oui ; le texte des cartes, jamais, par aucun chemin.
 */
const BAC = fs.mkdtempSync(path.join(os.tmpdir(), 'gmos-paquets-serveur-'));
/** Hors des données, comme en vrai : le serveur a le droit de lire tout le dossier des données. */
const APPLI = fs.mkdtempSync(path.join(os.tmpdir(), 'gmos-paquets-appli-'));
vi.mock('electron', () => ({
    app: { getPath: () => BAC }, ipcMain: { on: vi.fn(), handle: vi.fn() }, BrowserWindow: class {},
}));
vi.mock('./auditLog', () => ({ auditDenied: vi.fn(), auditNotice: vi.fn() }));

const { SyncServer } = await import('./SyncServer');
const { mediaAccess } = await import('./MediaAccess');
const ID = '11111111-1111-4111-8111-111111111111';
let ecoute: http.Server;

beforeAll(async () => {
    const dossier = path.join(BAC, 'paquets-importes', ID);
    fs.outputFileSync(path.join(dossier, 'card_1.webp'), 'image');
    fs.outputFileSync(path.join(dossier, 'textes.json'), '["secret"]');
    vi.stubEnv('APP_ROOT', APPLI);
    fs.outputFileSync(path.join(APPLI, 'public/assets/decks/jeu/1.jpg'), 'carte');
    fs.outputFileSync(path.join(APPLI, 'dist/assets/decks/jeu/2.jpg'), 'construite');
    fs.outputFileSync(path.join(APPLI, 'secret.jpg'), 'secret');
    mediaAccess.init(APPLI, path.join(BAC, 'temp'));
    const serveur = new SyncServer(
        { isDestroyed: () => false, webContents: { send: vi.fn() } } as unknown as import('electron').BrowserWindow,
        0, path.join(BAC, 'temp'), { lire: async () => null, ecrire: async () => {} },
    ) as unknown as { handleHttpRequest: http.RequestListener };
    ecoute = http.createServer((req, res) => serveur.handleHttpRequest(req, res)).listen(0, '127.0.0.1');
    await new Promise(pret => ecoute.once('listening', pret));
});
afterAll(async () => {
    vi.unstubAllEnvs();
    await new Promise(fini => ecoute.close(fini));
    fs.removeSync(BAC);
    fs.removeSync(APPLI);
});

const demander = (chemin: string) =>
    fetch(`http://127.0.0.1:${(ecoute.address() as AddressInfo).port}/media/${encodeURIComponent(chemin)}`);

describe('les images d’un paquet importé, vues d’une tablette (C10, C12)', () => {
    it('livre l’image, avec ou sans barre de tête', async () => {
        for (const debut of ['', '/']) {
            const reponse = await demander(`${debut}paquets-importes/${ID}/card_1.webp`);
            expect(reponse.status).toBe(200);
            expect(reponse.headers.get('content-type')).toBe('image/webp');
            expect(await reponse.text()).toBe('image');
        }
    });

    it.each([
        ['le texte des cartes', `paquets-importes/${ID}/textes.json`],
        ['le texte par son chemin complet', path.join(BAC, 'paquets-importes', ID, 'textes.json')],
        ['une remontée', `paquets-importes/${ID}/../${ID}/textes.json`],
        ['une remontée dans le dossier', 'paquets-importes/../media-roots.json'],
        ['un dossier inventé', 'paquets-importes/nimporte/card_1.webp'],
        ['une carte absente', `paquets-importes/${ID}/card_9.webp`],
    ])('refuse %s', async (_quoi, chemin) => {
        const reponse = await demander(chemin);
        expect(reponse.status).toBe(404);
        expect(await reponse.text()).not.toContain('secret');
    });
});

/** La carte d'un paquet créé à la main, projetée au Player Hub — § 1 bis, 28/12/2026. */
describe('les images livrées avec GM-OS', () => {
    it.each([
        ['assets/decks/jeu/1.jpg', 'carte'], ['/assets/decks/jeu/1.jpg', 'carte'], ['assets/decks/jeu/2.jpg', 'construite'],
    ])('livre %s', async (chemin, contenu) => {
        const reponse = await demander(chemin);
        expect(reponse.status).toBe(200);
        expect(await reponse.text()).toBe(contenu);
    });

    it.each(['assets/decks/jeu/9.jpg', 'assets/../../secret.jpg', 'assets/../secret.jpg', '/assets/../../../secret.jpg'])('refuse %s', async chemin => {
        const reponse = await demander(chemin);
        expect(reponse.status).toBe(404);
        expect(await reponse.text()).not.toContain('secret');
    });
});
