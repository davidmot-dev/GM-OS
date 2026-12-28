import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../../../i18n';
import type { DeckManifest } from '../../../types/deck.types';

const projectEntity = vi.fn(), addEvent = vi.fn();
vi.mock('../../image/useImageStore', () => ({ useImageStore: { getState: () => ({ projectEntity }) } }));
vi.mock('../../journal/useJournalStore', () => ({ useJournalStore: { getState: () => ({ isRecording: true, addEvent }) } }));
const { useSessionOSStore } = await import('./index');
const s = () => useSessionOSStore.getState();

const tarot = (x: Partial<DeckManifest> = {}): DeckManifest => ({
    id: 'd', name: 'Tarot', systemId: 'generic', folderPath: 'decks/tarot', cardCount: 1, format: 'tarot',
    orientation: 'portrait', useDiscard: true, ouvertAuxJoueurs: true, sensCompte: true, ...x,
});
const poser = (x: Partial<DeckManifest> = {}) => useSessionOSStore.setState({
    decks: [tarot(x)], isProjecting: false,
    deckStates: { d: { deckId: 'd', remainingIndices: [1], discardedIndices: [], currentCardIndex: null } },
});
beforeEach(() => { projectEntity.mockReset(); addEvent.mockReset(); });
afterEach(() => vi.restoreAllMocks());

/** Le sens de tirage, du geste au magasin — David, 28/12/2026. */
describe('tirer une carte dont le sens compte', () => {
    it('le meneur tire : le sens va au paquet, à la projection et au journal', async () => {
        poser();
        useSessionOSStore.setState({ isProjecting: true });
        vi.spyOn(Math, 'random').mockReturnValue(0.1);
        s().drawCard('d');
        expect(s().deckStates.d.inversees).toEqual([1]);
        await vi.waitFor(() => { expect(projectEntity).toHaveBeenCalled(); expect(addEvent).toHaveBeenCalled(); });
        expect(projectEntity.mock.calls[0][0].avatar).toBe('decks/tarot/card_1.png#inversee');
        expect(addEvent.mock.calls[0][0].title).toContain('(inversée)');
        expect(addEvent.mock.calls[0][0].metadata.imageUrl).toBe('decks/tarot/card_1.png');
    });

    it('un joueur pioche : sa carte a un sens aussi', () => {
        poser();
        vi.spyOn(Math, 'random').mockReturnValue(0.1);
        s().piocherUneCarte('d', 'pj');
        expect(s().deckStates.d).toMatchObject({ inversees: [1], enMain: [{ index: 1, porteur: 'pj' }] });
    });

    it('sans défausse, la même carte peut ressortir dans l’autre sens', () => {
        poser({ useDiscard: false });
        const hasard = vi.spyOn(Math, 'random').mockReturnValue(0.1);
        s().drawCard('d');
        expect(s().deckStates.d.inversees).toEqual([1]);
        hasard.mockReturnValue(0.9);
        s().drawCard('d');
        expect(s().deckStates.d).toMatchObject({ currentCardIndex: 1, inversees: [] });
    });

    it('le meneur corrige ; un remélange oublie tout', () => {
        poser();
        vi.spyOn(Math, 'random').mockReturnValue(0.9);
        s().drawCard('d');
        s().inverserLaCarte('d', 1);
        expect(s().deckStates.d.inversees).toEqual([1]);
        s().shuffleDeck('d');
        expect(s().deckStates.d.inversees ?? []).toEqual([]);
    });

    it('un paquet ordinaire garde l’état d’hier', () => {
        poser({ sensCompte: undefined });
        s().drawCard('d');
        s().inverserLaCarte('d', 1);
        expect(s().deckStates.d).not.toHaveProperty('inversees');
    });
});
