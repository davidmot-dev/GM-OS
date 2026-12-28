import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import path from 'node:path';
import os from 'node:os';
import fs from 'fs-extra';
import AdmZip from 'adm-zip';

/**
 * **Les images des paquets importés dans l'archive d'un pilote** — registre § 381, T10
 * (C16 à C18). De vrais zips, dans un bac jetable ; `profil` change pour jouer un autre poste.
 */
const BAC = fs.mkdtempSync(path.join(os.tmpdir(), 'gmos-archive-'));
let profil = path.join(BAC, 'a');
const canaux = new Map<string, (...args: unknown[]) => unknown>();
vi.mock('electron', () => ({
    app: { getPath: () => profil },
    ipcMain: { handle: (nom: string, f: (...args: unknown[]) => unknown) => canaux.set(nom, f) },
    dialog: {},
}));
const { registerNexusHandlers } = await import('./nexus_bridge');
const { cloreUnImport, ecrireUneImage, effacerUnPaquetImporte, lireLesTextes, ouvrirUnImport } = await import('./paquetsImportes');
registerNexusHandlers(event => (event as unknown) === 'meneur');

const appeler = <T>(canal: string, ...args: unknown[]) => canaux.get(canal)!('meneur', ...args) as Promise<T>;
const webp = (contenu: string) => new Uint8Array(Buffer.from(`RIFF0000WEBP${contenu}`));
const dossier = (id: string) => path.join(profil, 'paquets-importes', id);
const image = (id: string, nom: string) => fs.readFileSync(path.join(dossier(id), nom), 'latin1').slice(12);
const SECRET = 'texte réservé au meneur';

async function importer(cartes = 2) {
    const id = await ouvrirUnImport();
    await ecrireUneImage(id, 'back.webp', webp('dos'));
    for (let n = 1; n <= cartes; n++) await ecrireUneImage(id, `card_${n}.webp`, webp(`carte ${n}`));
    await cloreUnImport([{ dossierId: id, textes: Array.from({ length: cartes }, () => SECRET) }]);
    return id;
}
const fiche = (id: string, name = 'Lieux', deck = 'd1') => ({ id: deck, name, cardCount: 2, importe: { dossierId: id, le: '' } });

type Export = { success: boolean; outputPath: string; paquetsImportes?: { nombre: number; octets: number; sansImages: string[] } };
const exporter = (paquets?: object[]) => appeler<Export>('nexus:export-bundle', 'jeu', path.join(BAC, 'pilote'),
    JSON.stringify({ gameDriver: { id: 'jeu' }, ...(paquets ? { paquets } : {}) }), JSON.stringify({ bundleType: 'driver', driverId: 'jeu', driverName: 'Jeu' }), []);
const poser = (fichier: string, ...ids: string[]) => appeler<{ neufs: string[]; refuses: string[] }>(
    'nexus:poser-paquets', fichier, ids.map(dossierId => ({ dossierId, cartes: 2 })));
const noms = (fichier: string) => new AdmZip(fichier).getEntries().filter(e => !e.isDirectory).map(e => e.entryName.replace(/\\/g, '/')).sort();

beforeEach(() => { fs.emptyDirSync(BAC); profil = path.join(BAC, 'a'); });
afterAll(() => fs.removeSync(BAC));

describe('à l’aller (C16)', () => {
    it('emporte les images, jamais le texte des cartes', async () => {
        const id = await importer();
        const { outputPath, paquetsImportes } = await exporter([fiche(id), { id: 'm', name: 'Manuel', cardCount: 9 }]);
        expect(paquetsImportes).toEqual({ nombre: 1, octets: 12 * 3 + 'dos'.length + 'carte 1'.length * 2, sansImages: [] });
        expect(noms(outputPath)).toEqual(['manifest.json',
            ...['back.webp', 'card_1.webp', 'card_2.webp'].map(n => `paquets-importes/${id}/${n}`), 'state.json']);
        for (const e of new AdmZip(outputPath).getEntries()) expect(e.getData().toString('utf8')).not.toContain(SECRET);
    });

    it('un paquet dont les images manquent partout ne part pas, et se nomme', async () => {
        const bon = await importer();
        const { outputPath, paquetsImportes } = await exporter([fiche(bon), fiche(crypto.randomUUID(), 'Perdu', 'd2')]);
        expect(paquetsImportes).toMatchObject({ nombre: 1, sansImages: ['Perdu'] });
        const etat = JSON.parse(new AdmZip(outputPath).readAsText('state.json')) as { paquets: { name: string }[] };
        expect(etat.paquets.map(p => p.name)).toEqual(['Lieux']);
    });

    it('sans paquet importé, l’archive est celle d’avant (C18)', async () => {
        const { outputPath, paquetsImportes } = await exporter([{ id: 'm', name: 'Manuel', cardCount: 9 }]);
        expect(paquetsImportes).toBeUndefined();
        expect(noms(outputPath)).toEqual(['manifest.json', 'state.json']);
    });
});

describe('au retour (C17)', () => {
    it('sur un autre poste, les images arrivent et le texte est vide', async () => {
        const id = await importer();
        const { outputPath } = await exporter([fiche(id)]);
        profil = path.join(BAC, 'b');
        const lu = await appeler<{ success: boolean; assetData: object }>('nexus:import-bundle', outputPath);
        expect(lu).toMatchObject({ success: true, assetData: {} }); // rien vers la médiathèque
        expect(fs.existsSync(dossier(id))).toBe(false); // lire n'écrit rien : le meneur n'a pas encore choisi

        expect(await poser(outputPath, id)).toEqual({ neufs: [id], refuses: [] });
        expect(image(id, 'card_2.webp')).toBe('carte 2');
        expect(await lireLesTextes(id)).toEqual(['', '']);
        expect(fs.existsSync(path.join(profil, 'backups', 'paquets-importes', id, 'back.webp'))).toBe(true);
    });

    it('sur le même poste, un paquet effacé retrouve son TEXTE par la copie de sauvegarde', async () => {
        const id = await importer();
        const { outputPath } = await exporter([fiche(id)]);
        await effacerUnPaquetImporte(id, []);
        expect(await poser(outputPath, id)).toEqual({ neufs: [id], refuses: [] });
        expect(await lireLesTextes(id)).toEqual([SECRET, SECRET]);
        expect(fs.readJsonSync(path.join(profil, 'backups', 'paquets-importes', id, 'textes.json'))).toEqual([SECRET, SECRET]);
    });

    it('un dossier déjà là n’est pas remplacé, seulement complété', async () => {
        const id = await importer();
        const { outputPath } = await exporter([fiche(id)]);
        fs.writeFileSync(path.join(dossier(id), 'card_1.webp'), webp('la mienne'));
        for (const base of [dossier(id), path.join(profil, 'backups', 'paquets-importes', id)]) fs.removeSync(path.join(base, 'card_2.webp'));
        expect(await poser(outputPath, id)).toEqual({ neufs: [], refuses: [] });
        expect(image(id, 'card_1.webp')).toBe('la mienne');
        expect(image(id, 'card_2.webp')).toBe('carte 2');
        expect(await lireLesTextes(id)).toEqual([SECRET, SECRET]);
    });

    it('refuse une image fausse, une archive incomplète et un identifiant qui sort, sans bloquer les autres', async () => {
        const bon = await importer();
        const [faux, troue] = [crypto.randomUUID(), crypto.randomUUID()];
        const { outputPath } = await exporter([fiche(bon)]);
        // Refaite à neuf : adm-zip ne sait pas réécrire les entrées d'`archiver`.
        const zip = new AdmZip();
        for (const e of new AdmZip(outputPath).getEntries()) if (!e.isDirectory) zip.addFile(e.entryName, e.getData());
        for (const nom of ['back.webp', 'card_1.webp', 'card_2.webp']) zip.addFile(`paquets-importes/${faux}/${nom}`, Buffer.from('MZ programme'));
        zip.addFile(`paquets-importes/${troue}/back.webp`, Buffer.from(webp('dos')));
        zip.writeZip(outputPath);
        profil = path.join(BAC, 'b');
        expect(await poser(outputPath, faux, troue, '../../evil', bon)).toEqual({ neufs: [bon], refuses: [faux, troue, '../../evil'] });
        expect(fs.readdirSync(path.join(profil, 'paquets-importes')).filter(n => n !== '.provisoire')).toEqual([bon]);
    });

    it('le Hub et le projecteur ne peuvent rien poser', async () => {
        await expect(canaux.get('nexus:poser-paquets')!('hub', 'x', [])).rejects.toThrow('poste du meneur');
    });
});
