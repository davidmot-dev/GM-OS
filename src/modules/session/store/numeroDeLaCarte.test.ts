import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DeckManifest } from '../../../types/deck.types';

/**
 * **Le numéro annoncé est celui de la carte** — 28/12/2026. La projection et le
 * journal ajoutaient un à un numéro qui commençait déjà à 1.
 */
const projectEntity = vi.fn(), addEvent = vi.fn();
vi.mock('../../image/useImageStore', () => ({ useImageStore: { getState: () => ({ projectEntity }) } }));
vi.mock('../../journal/useJournalStore', () => ({ useJournalStore: { getState: () => ({ isRecording: true, addEvent }) } }));
const { useSessionOSStore } = await import('./index');

const paquet = (startAtZero: boolean): DeckManifest => ({
    id: 'd', name: 'Oracle', systemId: 'generic', folderPath: 'decks/oracle', startAtZero,
    cardCount: 5, format: 'poker', orientation: 'portrait', useDiscard: true,
});
const etat = (currentCardIndex: number | null) => ({
    d: { deckId: 'd', remainingIndices: [3], discardedIndices: [], currentCardIndex },
});

beforeEach(() => { projectEntity.mockReset(); addEvent.mockReset(); });

describe.each([false, true])('une carte sans nom, paquet commençant à zéro : %s', startAtZero => {
    it('tirée en projection, elle porte son propre numéro', async () => {
        useSessionOSStore.setState({ decks: [paquet(startAtZero)], deckStates: etat(null), isProjecting: true });
        useSessionOSStore.getState().drawCard('d');
        await vi.waitFor(() => { expect(projectEntity).toHaveBeenCalled(); expect(addEvent).toHaveBeenCalled(); });
        expect(projectEntity.mock.calls[0][0].name).toBe('Carte #3');
        expect(JSON.stringify(addEvent.mock.calls[0][0])).not.toContain('#4');
    });
    it('déjà tirée quand la projection s’allume, elle aussi', async () => {
        useSessionOSStore.setState({ decks: [paquet(startAtZero)], deckStates: etat(3), isProjecting: false });
        useSessionOSStore.getState().toggleProjection();
        await vi.waitFor(() => expect(projectEntity).toHaveBeenCalled());
        expect(projectEntity.mock.calls[0][0].name).toBe('Carte #3');
    });
});
