import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DeckManifest } from '../../../types/deck.types';
import { effacerLesImages, remettreLesImages } from './imagesDesPaquets';

const effacer = vi.fn(), remettreEnPlace = vi.fn();
const paquet = (id: string, dossierId?: string) => ({
    id, name: id, ...(dossierId ? { importe: { dossierId, le: 0 } } : {}),
}) as DeckManifest;

beforeEach(() => {
    effacer.mockReset().mockResolvedValue(true);
    remettreEnPlace.mockReset().mockResolvedValue({ remis: [], introuvables: [] });
    window.appBridge = { paquets: { effacer, remettreEnPlace } } as never;
});

describe('effacer les images des paquets retirés', () => {
    it('ne touche jamais aux fichiers d’un paquet manuel', async () => {
        await effacerLesImages([paquet('manuel')], []);
        expect(effacer).not.toHaveBeenCalled();
    });
    it('dit quels dossiers restent cités', async () => {
        await effacerLesImages([paquet('a', 'x')], [paquet('copie', 'x'), paquet('manuel'), paquet('b', 'y')]);
        expect(effacer.mock.calls).toEqual([['x', ['x', 'y']]]);
    });
    it('un échec sur un dossier n’empêche pas les suivants', async () => {
        const consigne = vi.spyOn(console, 'error').mockImplementation(() => {});
        effacer.mockRejectedValueOnce(new Error('occupé'));
        await effacerLesImages([paquet('a', 'x'), paquet('b', 'y')], []);
        expect(effacer).toHaveBeenCalledTimes(2);
        expect(consigne).toHaveBeenCalledOnce();
        consigne.mockRestore();
    });
});

describe('remettre les images au démarrage', () => {
    it('ne demande que les dossiers cités et nomme les paquets perdus', async () => {
        remettreEnPlace.mockResolvedValue({ remis: ['x'], introuvables: ['y'] });
        expect(await remettreLesImages([paquet('manuel'), paquet('a', 'x'), paquet('b', 'y')])).toEqual(['b']);
        expect(remettreEnPlace).toHaveBeenCalledWith(['x', 'y']);
    });
    it('sans paquet importé, ne fait rien', async () => {
        expect(await remettreLesImages([paquet('manuel')])).toEqual([]);
        expect(remettreEnPlace).not.toHaveBeenCalled();
    });
});
