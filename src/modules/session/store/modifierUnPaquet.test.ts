import { describe, it, expect, beforeEach } from 'vitest';
import { useSessionOSStore } from './index';
import type { DeckManifest, DeckSessionState } from '../../../types/deck.types';

/**
 * **Modifier un paquet ne reprend pas les cartes des joueurs** — 28/12/2026.
 *
 * Le formulaire renvoie TOUS les champs du paquet, nombre de cartes compris :
 * changer son seul nom vidait les mains et remélangeait la pioche. Seul un
 * changement réel de la numérotation justifie de repartir d'un paquet neuf.
 */
const PAQUET: DeckManifest = {
    id: 'd-1', name: 'Destin', systemId: 'generic', folderPath: 'decks/destin',
    cardCount: 5, format: 'poker', orientation: 'portrait', useDiscard: true,
};
const entame = (): DeckSessionState => ({
    deckId: 'd-1', remainingIndices: [4, 1], discardedIndices: [2], currentCardIndex: 5,
    enMain: [{ index: 3, porteur: 'pc-rick', face: 'revelee' }],
});
const etat = () => useSessionOSStore.getState().deckStates['d-1'];
const modifier = (champs: Partial<DeckManifest>) => useSessionOSStore.getState().updateDeck('d-1', champs);

beforeEach(() => {
    useSessionOSStore.setState({ decks: [PAQUET], deckStates: { 'd-1': entame() } });
});

describe('modifier un paquet entamé', () => {
    it('garde les quatre tas quand seul le nom change', () => {
        // `startAtZero: false` : ce que le formulaire envoie pour un paquet qui ne le déclare pas.
        modifier({ ...PAQUET, name: 'Destin II', startAtZero: false });
        expect(useSessionOSStore.getState().decks[0].name).toBe('Destin II');
        expect(etat()).toEqual(entame());
    });

    it('repart d’un paquet neuf quand le nombre de cartes change', () => {
        modifier({ cardCount: 6 });
        expect([...etat().remainingIndices].sort()).toEqual([1, 2, 3, 4, 5, 6]);
        expect(etat().enMain).toEqual([]);
    });

    it('repart d’un paquet neuf quand la numérotation passe à zéro', () => {
        modifier({ startAtZero: true });
        expect([...etat().remainingIndices].sort()).toEqual([0, 1, 2, 3, 4]);
    });
});
