import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useMediaUrl, useMediaUrlAvecSource } from './useMediaUrl';
import { useMediaStore, type MediaItem } from '../stores/useMediaStore';

/**
 * Trouvé par la vitrine le 2026-09-27 : les vignettes d'Image-OS montées
 * pendant une restauration restaient vides. La tuile cherchait son image avant
 * que `restaurerUnMedia` ne la remette en base, et ne réessayait jamais.
 */
describe('useMediaUrl — le média qui arrive après la tuile', () => {
    const etatDOrigine = useMediaStore.getState();
    const media: MediaItem = { id: 'm-restaure', name: 'carte.png', type: 'image', size: 3, createdAt: 0, tags: [], campaignIds: [] };

    beforeEach(() => {
        (window as unknown as { appBridge: unknown }).appBridge = {};
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        useMediaStore.setState(etatDOrigine, true);
        delete (window as unknown as { appBridge?: unknown }).appBridge;
    });

    it("s'affiche dès que la restauration le remet en base", async () => {
        const enBase = new Map<string, Blob>();
        const getMediaBlob = vi.fn(async (id: string) => enBase.get(id));
        useMediaStore.setState({ mediaList: [], getMediaBlob });

        const { result } = renderHook(() => useMediaUrl('m-restaure'));
        await waitFor(() => expect(getMediaBlob).toHaveBeenCalledTimes(1));
        expect(result.current).toBeUndefined();

        // Ce que fait `restaurerUnMedia` : les octets en base, la fiche dans la liste.
        act(() => {
            enBase.set('m-restaure', new Blob(['png'], { type: 'image/png' }));
            useMediaStore.setState(s => ({ mediaList: [media, ...s.mediaList] }));
        });

        await waitFor(() => expect(result.current).toMatch(/^data:image\/png;base64,/));
    });

    it("ne relance rien pour une adresse qui n'est pas un média de la base", async () => {
        const getMediaBlob = vi.fn();
        useMediaStore.setState({ mediaList: [], getMediaBlob });

        const { result } = renderHook(() => useMediaUrl('https://exemple.org/carte.png'));
        await waitFor(() => expect(result.current).toBe('https://exemple.org/carte.png'));

        act(() => useMediaStore.setState({ mediaList: [media] }));
        expect(getMediaBlob).not.toHaveBeenCalled();
    });

    it.each(['paquets-importes/abc/card_1.webp', '/paquets-importes/abc/card_1.webp'])(
        'sert %s par le protocole sur le PC, par le serveur du meneur sur une tablette', async adresse => {
            const auPoste = renderHook(() => useMediaUrl(adresse));
            await waitFor(() => expect(auPoste.result.current).toBe('gmos://media/paquets-importes/abc/card_1.webp'));

            delete (window as unknown as { appBridge?: unknown }).appBridge;
            const surTablette = renderHook(() => useMediaUrl(adresse));
            await waitFor(() => expect(surTablette.result.current)
                .toMatch(/^http:\/\/localhost:\d+\/media\/paquets-importes%2Fabc%2Fcard_1\.webp$/));
        });

    it('cherche une carte inversée sans son sens, et le remet sur l’adresse trouvée', async () => {
        const getMediaBlob = vi.fn(async (id: string) => id === 'm-pendu' ? new Blob(['png'], { type: 'image/png' }) : undefined);
        useMediaStore.setState({ mediaList: [], getMediaBlob });
        const { result, rerender } = renderHook(({ source }) => useMediaUrlAvecSource(source), {
            initialProps: { source: 'm-pendu#inversee' },
        });
        await waitFor(() => expect(result.current.url).toMatch(/^data:image\/png;base64,.*#inversee$/));
        expect(result.current.source).toBe('m-pendu#inversee');

        rerender({ source: 'm-pendu' });
        await waitFor(() => expect(result.current).toEqual({
            source: 'm-pendu', url: expect.not.stringContaining('#inversee'),
        }));
    });

    it('laisse telle quelle l’image d’un paquet manuel', async () => {
        const { result } = renderHook(() => useMediaUrl('/assets/decks/torg/card_1.png'));
        await waitFor(() => expect(result.current).toBe('/assets/decks/torg/card_1.png'));
    });

    it('convertit une data URI une seule fois malgré les autres médias et les rendus', async () => {
        const charger = vi.fn(async () => ({ blob: async () => new Blob(['png']) }));
        vi.stubGlobal('fetch', charger);
        const creer = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:carte');
        useMediaStore.setState({ mediaList: [], getMediaBlob: vi.fn() });
        const { result, rerender } = renderHook(() => useMediaUrl('data:image/png;base64,cG5n'));
        await waitFor(() => expect(result.current).toBe('blob:carte'));
        act(() => useMediaStore.setState({ mediaList: [media] }));
        rerender();
        expect(charger).toHaveBeenCalledTimes(1);
        expect(creer).toHaveBeenCalledTimes(1);
    });

    it('ignore un ancien chargement qui arrive après le changement de source', async () => {
        let terminer!: (blob: Blob) => void;
        useMediaStore.setState({
            getMediaBlob: vi.fn(() => new Promise<Blob>(resolve => { terminer = resolve; })),
        });
        const { result, rerender } = renderHook(({ source }) => useMediaUrl(source), {
            initialProps: { source: 'm-ancien' },
        });
        rerender({ source: 'https://exemple.org/nouveau.png' });
        await act(async () => { terminer(new Blob(['ancien'])); });
        expect(result.current).toBe('https://exemple.org/nouveau.png');
    });

    it('identifie la source de l’adresse conservée pendant un nouveau chargement', async () => {
        let terminer!: (blob: Blob) => void;
        useMediaStore.setState({ getMediaBlob: vi.fn(() => new Promise<Blob>(resolve => { terminer = resolve; })) });
        const { result, rerender } = renderHook(source => useMediaUrlAvecSource(source), {
            initialProps: 'https://exemple.org/avant.png',
        });
        await waitFor(() => expect(result.current.url).toBe('https://exemple.org/avant.png'));
        rerender('m-video');
        expect(result.current).toEqual({ source: 'https://exemple.org/avant.png', url: 'https://exemple.org/avant.png' });
        await act(async () => terminer(new Blob(['film'], { type: 'video/webm' })));
        await waitFor(() => expect(result.current).toEqual({ source: 'm-video', url: expect.stringMatching(/^data:video\/webm;base64,/) }));
    });

    it('une ancienne lecture ne change pas l’identité de la nouvelle adresse', async () => {
        let terminer!: (blob: Blob) => void;
        useMediaStore.setState({ getMediaBlob: vi.fn(() => new Promise<Blob>(resolve => { terminer = resolve; })) });
        const { result, rerender } = renderHook(source => useMediaUrlAvecSource(source), { initialProps: 'm-ancien' });
        rerender('https://exemple.org/apres.png');
        await act(async () => terminer(new Blob(['ancien'], { type: 'video/webm' })));
        expect(result.current).toEqual({ source: 'https://exemple.org/apres.png', url: 'https://exemple.org/apres.png' });
    });
});

describe('l’adresse cassée du générateur de PNJ (2026-10-17)', () => {
    it('gmos://media/m-… redevient l’identifiant du média ; un vrai chemin ne bouge pas', async () => {
        const { reparerLAdresse } = await import('./useMediaUrl');
        expect(reparerLAdresse('gmos://media/m-2e6fc58b-f4a1-4bd6-b717-286c09014e52')).toBe('m-2e6fc58b-f4a1-4bd6-b717-286c09014e52');
        expect(reparerLAdresse('gmos://media/C:/portraits/lina.png')).toBe('gmos://media/C:/portraits/lina.png');
        expect(reparerLAdresse(undefined)).toBeUndefined();
    });
});
