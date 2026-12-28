import { describe, it, expect, beforeEach, afterAll, vi } from 'vitest';
import path from 'node:path';
import fs from 'fs-extra';
import os from 'node:os';

/**
 * **Les images des paquets importés** — registre § 381, T2. Tout se joue dans un
 * bac jetable : aucun essai n'approche le profil de David.
 */
const BAC = fs.mkdtempSync(path.join(os.tmpdir(), 'gmos-paquets-'));
const canaux = new Map<string, (...args: unknown[]) => unknown>();
vi.mock('electron', () => ({
    app: { getPath: () => BAC },
    ipcMain: { handle: (nom: string, f: (...args: unknown[]) => unknown) => canaux.set(nom, f) },
}));

const {
    abandonnerUnImport, balayerLesProvisoires, cloreUnImport, ecrireUneImage, effacerUnPaquetImporte,
    enregistrerLesPaquetsImportes, lireLesTextes, ouvrirUnImport, remettreEnPlace,
} = await import('./paquetsImportes');

const RACINE = path.join(BAC, 'paquets-importes');
const MIROIR = path.join(BAC, 'backups', 'paquets-importes');
const webp = (contenu = 'x') => new Uint8Array(Buffer.from(`RIFF0000WEBP${contenu}`));
const fichiers = (dossier: string) => fs.existsSync(dossier)
    ? fs.readdirSync(dossier).filter(nom => nom !== '.provisoire').sort() : null;

/** Un import complet, prêt à clore. */
async function preparer(cartes = 2) {
    const id = await ouvrirUnImport();
    await ecrireUneImage(id, 'back.webp', webp('dos'));
    for (let n = 1; n <= cartes; n++) await ecrireUneImage(id, `card_${n}.webp`, webp(`carte ${n}`));
    return { dossierId: id, textes: Array.from({ length: cartes }, (_, i) => `Texte ${i + 1}`) };
}
async function importer() {
    const paquet = await preparer();
    await cloreUnImport([paquet]);
    return paquet.dossierId;
}

beforeEach(() => { fs.emptyDirSync(BAC); });
afterAll(() => fs.removeSync(BAC));

describe('importer (C5, C14)', () => {
    it('range le paquet entier et le copie aussitôt', async () => {
        const paquet = await preparer();
        expect(fichiers(path.join(RACINE, paquet.dossierId))).toBeNull();

        expect(await cloreUnImport([paquet])).toEqual({ copie: true });
        const attendus = ['back.webp', 'card_1.webp', 'card_2.webp', 'textes.json'];
        expect(fichiers(path.join(RACINE, paquet.dossierId))).toEqual(attendus);
        expect(fichiers(path.join(MIROIR, paquet.dossierId))).toEqual(attendus);
        expect(await lireLesTextes(paquet.dossierId)).toEqual(['Texte 1', 'Texte 2']);
    });

    it('ne laisse rien quand un des paquets est incomplet', async () => {
        const bon = await preparer();
        const troue = await preparer();
        await expect(cloreUnImport([bon, { ...troue, textes: ['a', 'b', 'c'] }])).rejects.toThrow('card_3.webp');
        expect(fichiers(RACINE)).toEqual([]);
        expect(fichiers(path.join(RACINE, '.provisoire'))).toEqual([]);
        expect(fichiers(MIROIR)).toBeNull();
    });

    it('défait les paquets déjà posés quand le dernier échoue', async () => {
        const premier = await preparer();
        const second = await preparer();
        // La place du second est déjà prise : son renommage échoue.
        fs.outputFileSync(path.join(RACINE, second.dossierId, 'occupe.txt'), 'ancien');
        await expect(cloreUnImport([premier, second])).rejects.toThrow();
        expect(fichiers(RACINE)).toEqual([second.dossierId]);
        expect(fichiers(path.join(RACINE, second.dossierId))).toEqual(['occupe.txt']);
    });

    it('réussit même si la copie de sauvegarde échoue, et le dit', async () => {
        const paquet = await preparer();
        fs.outputFileSync(MIROIR, 'un fichier à la place du dossier');
        expect(await cloreUnImport([paquet])).toEqual({ copie: false });
        expect(fichiers(path.join(RACINE, paquet.dossierId))).toHaveLength(4);
    });

    it('abandonner efface le provisoire ; le démarrage efface ceux d’un import coupé', async () => {
        const abandonne = await preparer();
        await abandonnerUnImport([abandonne.dossierId]);
        await expect(cloreUnImport([abandonne])).rejects.toThrow();

        const garde = await importer();
        const coupe = await preparer();
        await balayerLesProvisoires();
        await expect(cloreUnImport([coupe])).rejects.toThrow();
        expect(fichiers(path.join(RACINE, garde))).toHaveLength(4);
    });
});

describe('ce qui est refusé', () => {
    it('un identifiant qui n’en est pas un, partout', async () => {
        fs.outputFileSync(path.join(BAC, 'precieux', 'campagne.json'), '{}');
        for (const id of ['../precieux', '..', '', 'C:/Windows', `${'a'.repeat(8)}/..`]) {
            await expect(ecrireUneImage(id, 'back.webp', webp())).rejects.toThrow();
            await expect(cloreUnImport([{ dossierId: id, textes: ['a'] }])).rejects.toThrow();
            await expect(abandonnerUnImport([id])).rejects.toThrow();
            await expect(effacerUnPaquetImporte(id, [])).rejects.toThrow();
            await expect(lireLesTextes(id)).rejects.toThrow();
        }
        expect(fs.existsSync(path.join(BAC, 'precieux', 'campagne.json'))).toBe(true);
    });

    it('un autre nom de fichier, ou autre chose qu’une image WebP', async () => {
        const id = await ouvrirUnImport();
        for (const nom of ['../back.webp', 'card_0.webp', 'card_1.exe', 'textes.json']) {
            await expect(ecrireUneImage(id, nom, webp())).rejects.toThrow();
        }
        await expect(ecrireUneImage(id, 'card_1.webp', new Uint8Array(Buffer.from('<html>')))).rejects.toThrow();
    });
});

describe('effacer (C15)', () => {
    it('efface les images et garde la copie', async () => {
        const id = await importer();
        expect(await effacerUnPaquetImporte(id, [])).toBe(true);
        expect(fichiers(path.join(RACINE, id))).toBeNull();
        expect(fichiers(path.join(MIROIR, id))).toHaveLength(4);
    });

    it('ne touche à rien si un autre paquet s’en sert encore', async () => {
        const id = await importer();
        expect(await effacerUnPaquetImporte(id, [id])).toBe(false);
        expect(fichiers(path.join(RACINE, id))).toHaveLength(4);
    });

    it('garde les images quand la copie est impossible', async () => {
        const id = await importer();
        fs.removeSync(MIROIR);
        fs.outputFileSync(MIROIR, 'un fichier à la place du dossier');
        await expect(effacerUnPaquetImporte(id, [])).rejects.toThrow();
        expect(fichiers(path.join(RACINE, id))).toHaveLength(4);
    });
});

describe('remettre en place (C14)', () => {
    it('rend un dossier disparu ou troué, sans ressusciter un paquet supprimé', async () => {
        const disparu = await importer();
        const troue = await importer();
        const supprime = await importer();
        fs.removeSync(path.join(RACINE, disparu));
        fs.removeSync(path.join(RACINE, troue, 'card_2.webp'));
        await effacerUnPaquetImporte(supprime, []);

        expect(await remettreEnPlace([disparu, troue])).toEqual({ remis: [disparu, troue], introuvables: [] });
        expect(fichiers(path.join(RACINE, disparu))).toHaveLength(4);
        expect(fichiers(path.join(RACINE, troue))).toHaveLength(4);
        expect(fichiers(path.join(RACINE, supprime))).toBeNull();
    });

    it('n’écrase pas ce qui est là, recopie ce qui manquait au filet, et dit ce qui est perdu', async () => {
        const id = await importer();
        fs.removeSync(path.join(MIROIR, id));
        const perdu = '00000000-0000-4000-8000-000000000000';
        expect(await remettreEnPlace([id, perdu])).toEqual({ remis: [], introuvables: [perdu] });
        expect(fichiers(path.join(MIROIR, id))).toHaveLength(4);
    });
});

describe('les canaux', () => {
    it('refusent toute fenêtre qui n’est pas celle du meneur', async () => {
        enregistrerLesPaquetsImportes(event => (event as unknown) === 'meneur');
        expect([...canaux.keys()].every(c => c.startsWith('paquets:'))).toBe(true);
        for (const canal of canaux.values()) await expect(async () => canal('hub')).rejects.toThrow('meneur');
        expect(await canaux.get('paquets:ouvrir')!('meneur')).toMatch(/^[0-9a-f-]{36}$/);
    });
});
