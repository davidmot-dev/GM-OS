import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '../../../i18n';
import DeckLibrary from './DeckLibrary';
import DeckPlayer from './DeckPlayer';
import HubMainDeCartes from '../../../components/hub/HubMainDeCartes';
import FondProjete from '../../../components/hub/FondProjete';
import { useSessionOSStore } from '../useSessionOSStore';
import { useImageStore } from '../../image/useImageStore';
import type { DeckManifest } from '../../../types/deck.types';

const TAROT: DeckManifest = {
    id: 't', name: 'Tarot', systemId: 'generic', folderPath: 'assets/decks/tarot', cardCount: 22, format: 'tarot', orientation: 'portrait',
    useDiscard: true, sensCompte: true, cardMetadata: { 12: { name: 'Le Pendu' } },
};
const s = () => useSessionOSStore.getState();
const poser = (paquet: DeckManifest, inversees: number[] = []) => useSessionOSStore.setState({
    decks: [paquet], selectedDeckId: 't', isProjecting: false,
    deckStates: { t: { deckId: 't', remainingIndices: [1], discardedIndices: [], currentCardIndex: 12, inversees } },
});
const image = () => document.querySelector<HTMLImageElement>('img[src$="card_12.png"]')!;
beforeEach(() => { window.appBridge = undefined as never; });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

/** Le sens de tirage à l'écran — David, 28/12/2026. */
describe('le sens de tirage', () => {
    it('se coche dans la définition, d’un paquet importé aussi', () => {
        poser({ ...TAROT, sensCompte: undefined, importe: { dossierId: 'x', le: 0 } });
        render(<DeckLibrary />);
        const ligne = () => within(screen.getByRole('heading', { name: 'Tarot' }).closest('[data-panneau]') as HTMLElement);
        const regler = () => {
            fireEvent.click(ligne().getByTitle('Modifier la configuration'));
            fireEvent.click(screen.getByLabelText('Le sens de tirage compte'));
            fireEvent.click(screen.getByRole('button', { name: 'Mettre à jour' }));
        };
        expect(ligne().queryByText('Sens de tirage')).toBeNull();
        regler();
        expect(s().decks[0].sensCompte).toBe(true);
        expect(ligne().getByText('Sens de tirage')).toBeTruthy();
        expect(s().deckStates.t.currentCardIndex).toBe(12);
        regler();
        expect(s().decks[0].sensCompte).toBeUndefined();
    });

    it('le meneur voit la carte retournée, et la corrige ; la projection suit', () => {
        poser(TAROT, [12]);
        const projeter = vi.spyOn(useImageStore.getState(), 'projectEntity').mockResolvedValue(undefined);
        render(<DeckPlayer />);
        expect(screen.getByText('Inversée')).toBeTruthy();
        expect(image().style.transform).toBe('rotate(180deg)');

        fireEvent.click(screen.getByRole('button', { name: 'Inverser' }));
        expect(screen.getByText('À l\'endroit')).toBeTruthy();
        expect(image().style.transform).toBe('');
        expect(projeter).not.toHaveBeenCalled();

        cleanup();
        useSessionOSStore.setState({ isProjecting: true });
        render(<DeckPlayer />);
        fireEvent.click(screen.getByRole('button', { name: 'Inverser' }));
        expect(projeter.mock.calls[0][0]).toMatchObject({ avatar: 'assets/decks/tarot/card_12.png#inversee' });
    });

    it('un paquet ordinaire n’offre ni mention ni bouton', () => {
        poser({ ...TAROT, sensCompte: undefined }, [12]);
        render(<DeckPlayer />);
        expect(screen.queryByRole('button', { name: 'Inverser' })).toBeNull();
        expect(image().style.transform).toBe('');
    });

    it('la tablette retourne la carte et le dit, en main comme en grand', () => {
        poser(TAROT);
        useSessionOSStore.setState({ mainsDesPaquets: { t: [{ porteur: 'pj', revelees: [12], scellees: 0, inversees: [12] }] } });
        render(<HubMainDeCartes characterId="pj" />);
        expect(screen.getByText('Inversée')).toBeTruthy();
        expect(image().style.transform).toBe('rotate(180deg)');
        fireEvent.click(image());
        const enGrand = screen.getByRole('dialog');
        expect(within(enGrand).getByText('Inversée')).toBeTruthy();
        expect(within(enGrand).getByRole('img').style.transform).toBe('rotate(180deg)');
    });

    it('le fond des hubs retourne l’image projetée, et elle seule', () => {
        const { container, rerender } = render(<FondProjete url="http://x/card_12.png#inversee" estUneVideo={false} />);
        expect((container.firstChild as HTMLElement).style.transform).toBe('rotate(180deg)');
        rerender(<FondProjete url="http://x/card_12.png" estUneVideo={false} />);
        expect((container.firstChild as HTMLElement).style.transform).toBe('');
    });
});
