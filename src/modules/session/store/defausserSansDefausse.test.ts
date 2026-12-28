import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DeckManifest } from '../../../types/deck.types';

const { useSessionOSStore } = await import('./index');
const s = () => useSessionOSStore.getState();

const poser = (x: Partial<DeckManifest>) => useSessionOSStore.setState({
    decks: [{
        id: 'd', name: 'Tarot', systemId: 'generic', folderPath: 'decks/tarot', cardCount: 3, format: 'tarot',
        orientation: 'portrait', useDiscard: false, ...x,
    }],
    deckStates: { d: { deckId: 'd', remainingIndices: [1, 3], discardedIndices: [], currentCardIndex: 2, inversees: [2] } },
});
afterEach(() => vi.restoreAllMocks());

/** La carte disparaissait jusqu'au remélange — registre § 1 bis, 28/12/2026. */
describe('« Défausser » la carte tirée', () => {
    it('en mode Oracle, elle retourne dans la pioche, mélangée', () => {
        poser({});
        vi.spyOn(Math, 'random').mockReturnValue(0);
        s().discardCard('d');
        const { remainingIndices, discardedIndices, currentCardIndex } = s().deckStates.d;
        expect([...remainingIndices].sort()).toEqual([1, 2, 3]);
        expect(remainingIndices).not.toEqual([1, 3, 2]);
        expect(discardedIndices).toEqual([]);
        expect(currentCardIndex).toBeNull();
    });

    it('en mode Oracle, elle oublie son sens en revenant', () => {
        poser({ sensCompte: true });
        s().discardCard('d');
        expect(s().deckStates.d.inversees).toEqual([]);
    });

    it('en mode Standard, elle va en défausse et garde son sens', () => {
        poser({ useDiscard: true, sensCompte: true });
        s().discardCard('d');
        expect(s().deckStates.d).toMatchObject({
            remainingIndices: [1, 3], discardedIndices: [2], currentCardIndex: null, inversees: [2],
        });
    });
});
