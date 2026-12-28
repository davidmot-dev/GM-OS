import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { DeckManifest } from '../../../types/deck.types';
import type { PaquetAImporter } from './construireLesPaquets';
import { useSessionOSStore } from '../store';

vi.mock('./rendu', () => ({ dosNeutre: vi.fn(async () => new Blob(['neutre'])) }));
const { enregistrerLImport } = await import('./enregistrerLImport');

const paquet = (nom: string, cartes: number, dos: Blob | null = new Blob(['dos'])): PaquetAImporter => ({
    categorie: null,
    nom, dos, format: 'tarot', orientation: 'portrait',
    cartes: Array.from({ length: cartes }, (_, i) => ({ page: i + 2, image: new Blob([`${nom} ${i + 1}`]), texte: `Secret ${i + 1}` })),
});

const ecrites: string[] = [];
let ajoutes: Omit<DeckManifest, 'id'>[];
const ajouterLePaquet = (p: Omit<DeckManifest, 'id'>) => { ajoutes.push(p); };
function pontFictif() {
    let n = 0;
    return {
        ouvrir: vi.fn(async () => `dossier-${++n}`),
        ecrireImage: vi.fn(async (id: string, nom: string, octets: Uint8Array) => {
            ecrites.push(`${id}/${nom}=${new TextDecoder().decode(octets)}`);
        }),
        clore: vi.fn(async () => ({ copie: true })),
        abandonner: vi.fn(async () => {}),
    };
}
beforeEach(() => { ajoutes = []; ecrites.length = 0; });

describe('enregistrer un import', () => {
    it('écrit les images, clôt, puis ajoute une fiche par paquet — sans le texte', async () => {
        const pont = pontFictif();
        expect(await enregistrerLImport([paquet('A', 2), paquet('B', 1, null)], { pont, ajouterLePaquet, systemId: 'torg' }))
            .toEqual({ copie: true });
        expect(ecrites).toEqual([
            'dossier-1/back.webp=dos', 'dossier-1/card_1.webp=A 1', 'dossier-1/card_2.webp=A 2',
            'dossier-2/back.webp=neutre', 'dossier-2/card_1.webp=B 1',
        ]);
        expect(pont.clore).toHaveBeenCalledWith([
            { dossierId: 'dossier-1', textes: ['Secret 1', 'Secret 2'] }, { dossierId: 'dossier-2', textes: ['Secret 1'] },
        ]);
        expect(ajoutes[0]).toMatchObject({
            name: 'A', systemId: 'torg', folderPath: 'paquets-importes/dossier-1', cardCount: 2, format: 'tarot',
            extension: '.webp', filenamePattern: 'card_{n}', importe: { dossierId: 'dossier-1' },
        });
        // Fermé aux joueurs tant que le meneur ne l'ouvre pas (C11), et rien du texte (C12).
        expect(ajoutes.every(p => !p.ouvertAuxJoueurs)).toBe(true);
        expect(JSON.stringify(ajoutes)).not.toContain('Secret');
    });

    it.each(['ecrireImage', 'clore'] as const)('ne laisse rien quand %s échoue', async geste => {
        const pont = pontFictif();
        pont[geste].mockRejectedValue(new Error('disque plein'));
        await expect(enregistrerLImport([paquet('A', 1)], { pont, ajouterLePaquet, systemId: 'x' })).rejects.toThrow('disque plein');
        expect(pont.abandonner).toHaveBeenCalledWith(['dossier-1']);
        expect(ajoutes).toEqual([]);
    });

    it('s’arrête et nettoie quand on annule en route', async () => {
        const pont = pontFictif();
        const arret = new AbortController();
        pont.ecrireImage.mockImplementationOnce(async () => arret.abort());
        await expect(enregistrerLImport([paquet('A', 3)], { pont, ajouterLePaquet, systemId: 'x', signal: arret.signal }))
            .rejects.toMatchObject({ name: 'AbortError' });
        expect(pont.ecrireImage).toHaveBeenCalledTimes(1);
        expect(pont.clore).not.toHaveBeenCalled();
        expect(pont.abandonner).toHaveBeenCalledWith(['dossier-1']);
        expect(ajoutes).toEqual([]);
    });

    it('donne un identifiant à chacun des paquets ajoutés d’un coup', async () => {
        useSessionOSStore.setState({ decks: [], deckStates: {} });
        await enregistrerLImport([paquet('A', 1), paquet('B', 2)], {
            pont: pontFictif(), ajouterLePaquet: useSessionOSStore.getState().addDeck, systemId: 'x',
        });
        const { decks, deckStates } = useSessionOSStore.getState();
        expect(new Set(decks.map(d => d.id)).size).toBe(2);
        expect(decks.map(d => deckStates[d.id].remainingIndices.length)).toEqual([1, 2]);
    });
});
