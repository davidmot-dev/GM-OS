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
    mediaAccess.init(path.join(BAC, 'app'), path.join(BAC, 'temp'));
    const serveur = new SyncServer(
        { isDestroyed: () => false, webContents: { send: vi.fn() } } as unknown as import('electron').BrowserWindow,
        0, path.join(BAC, 'temp'), { lire: async () => null, ecrire: async () => {} },
    ) as unknown as { handleHttpRequest: http.RequestListener };
    ecoute = http.createServer((req, res) => serveur.handleHttpRequest(req, res)).listen(0, '127.0.0.1');
    await new Promise(pret => ecoute.once('listening', pret));
});
afterAll(async () => {
    await new Promise(fini => ecoute.close(fini));
    fs.removeSync(BAC);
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
