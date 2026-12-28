import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../../../i18n';
import DeckLibrary from './DeckLibrary';
import { useSessionOSStore } from '../useSessionOSStore';
import { useModalStore } from '../../../stores/useModalStore';
import type { DeckManifest } from '../../../types/deck.types';

const base = { systemId: 'generic', cardCount: 3, format: 'poker', orientation: 'portrait', useDiscard: true } as const;
const IMPORTE: DeckManifest = {
    ...base, id: 'i', name: 'Lieux', folderPath: 'paquets-importes/x', extension: '.webp', filenamePattern: 'card_{n}',
    importe: { dossierId: 'x', le: 0 },
};
const MANUEL: DeckManifest = { ...base, id: 'm', name: 'Oracle', folderPath: 'assets/decks/oracle' };
const main = { deckId: 'i', remainingIndices: [1], discardedIndices: [2], currentCardIndex: null, enMain: [{ index: 3, porteur: 'pj', face: 'revelee' as const }] };
const effacer = vi.fn();
const session = () => useSessionOSStore.getState();
const ligne = (nom: string) => within(screen.getByRole('heading', { name: nom }).closest('[data-panneau]') as HTMLElement);

beforeEach(() => {
    effacer.mockReset().mockResolvedValue(true);
    window.appBridge = { paquets: { effacer } } as never;
    useSessionOSStore.setState({ decks: [IMPORTE, MANUEL], deckStates: { i: main } });
});

describe('un paquet importé dans la bibliothèque', () => {
    it('porte sa marque, pas le paquet manuel', () => {
        render(<DeckLibrary />);
        expect(ligne('Lieux').getByText('Importé')).toBeTruthy();
        expect(ligne('Oracle').queryByText('Importé')).toBeNull();
    });

    it('ne laisse modifier que ce qui ne touche pas à ses images, et garde les mains', () => {
        render(<DeckLibrary />);
        fireEvent.click(ligne('Lieux').getByTitle('Modifier la configuration'));
        for (const id of ['deck-folder-path', 'deck-card-count', 'deck-filename-pattern', 'deck-verso-pattern', 'deck-extension-input', 'deck-extension-select', 'deck-padding', 'startAtZero']) {
            expect(document.getElementById(id), id).toBeNull();
        }
        fireEvent.change(document.getElementById('deck-name')!, { target: { value: 'Ports' } });
        fireEvent.click(screen.getByRole('button', { name: 'Mettre à jour' }));
        expect(session().decks[0]).toEqual({ ...IMPORTE, name: 'Ports' });
        expect(session().deckStates.i).toEqual(main);
    });

    it('le formulaire d’un paquet manuel est complet', () => {
        render(<DeckLibrary />);
        fireEvent.click(ligne('Oracle').getByTitle('Modifier la configuration'));
        for (const id of ['deck-folder-path', 'deck-card-count', 'deck-filename-pattern', 'startAtZero']) {
            expect(document.getElementById(id), id).not.toBeNull();
        }
    });

    it('se supprime après confirmation, ses images avec lui', async () => {
        render(<DeckLibrary />);
        fireEvent.click(ligne('Lieux').getByTitle('Supprimer le paquet'));
        expect(useModalStore.getState().message).toContain('ses images seront effacées');
        expect(effacer).not.toHaveBeenCalled();
        useModalStore.getState().onConfirm?.();
        await waitFor(() => expect(effacer).toHaveBeenCalledWith('x', []));
        expect(session().decks.map(d => d.id)).toEqual(['m']);
    });

    it('n’annonce pas l’effacement si un autre paquet partage ses images', () => {
        useSessionOSStore.setState({ decks: [IMPORTE, { ...IMPORTE, id: 'copie', name: 'Copie' }] });
        render(<DeckLibrary />);
        fireEvent.click(ligne('Lieux').getByTitle('Supprimer le paquet'));
        expect(useModalStore.getState().message).not.toContain('images');
    });

    it('supprimer un paquet manuel n’efface aucun fichier', () => {
        render(<DeckLibrary />);
        fireEvent.click(ligne('Oracle').getByTitle('Supprimer le paquet'));
        expect(useModalStore.getState().message).not.toContain('images');
        useModalStore.getState().onConfirm?.();
        expect(effacer).not.toHaveBeenCalled();
    });
});
