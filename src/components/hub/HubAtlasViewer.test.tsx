// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { HubAtlasViewer } from './HubAtlasViewer';
import { useSessionOSStore } from '../../modules/session/useSessionOSStore';
import type { AtlasMap } from '../../modules/session/store/types';
import type { EchelleDeCarte } from '../../modules/map/echelle/echelle';
import type { TacticalConfig } from '../../types/drivers';

/**
 * **La règle de la tablette sur l'image de l'Atlas** — chantier « L'échelle des cartes et les
 * portées des pilotes », T19 (C21). Deux touchers, la distance et la bande du jeu du
 * personnage ; sans échelle, pas de règle. La tablette est un contexte non sûr : l'essai
 * retire `crypto.randomUUID` et déclare le contexte non sûr, comme sur une vraie tablette.
 */

const COC: TacticalConfig = {
    useTacticalAI: true, mesure: 'distance', uniteDeDistance: 'm',
    ranges: {
        contact: { label: 'Contact', maxUnits: 1, modifier: 0 },
        courte: { label: 'Courte', maxUnits: 15, modifier: 0 },
        moyenne: { label: 'Moyenne', maxUnits: 50, modifier: -2 },
        longue: { label: 'Longue', maxUnits: 100, modifier: -4 },
        extreme: { label: 'Extrême', maxUnits: 200, modifier: -8 },
    },
};
const calee: EchelleDeCarte = {
    caseEnPixels: 50, decalage: { x: 0, y: 0 }, valeurDUneCase: 1.5, unite: 'm',
    provenance: { taille: 'calee', valeur: 'calee' }, acceptee: true,
};
const IMAGE = 'data:image/png;base64,iVBORw0KGgo=';
const carte = (echelle?: unknown): AtlasMap => ({
    id: 'a1', name: 'Station Varn', fileUrl: IMAGE, isVideo: false, type: 'battlemap',
    narrativeDescription: 'Le pont C.', gmNotes: '', linkedEntities: [], campaignId: 'c1', isVisited: true,
    ...(echelle !== undefined ? { echelle } : {}),
});

let avant: { players: unknown; campaigns: unknown; customGameDrivers: unknown };
beforeEach(() => {
    const etat = useSessionOSStore.getState();
    avant = { players: etat.players, campaigns: etat.campaigns, customGameDrivers: etat.customGameDrivers };
    useSessionOSStore.setState({
        players: [{ id: 'j1', name: 'Joueur', characters: [{ id: 'pj-nel', name: 'Nel Varga', systemId: 'jeu-t19' }] }],
        campaigns: [],
        customGameDrivers: [{ id: 'jeu-t19', name: 'Jeu T19', tactical: COC }],
    } as never);
    // Comme sur une vraie tablette en http://192.168… : pas d'API de contexte sûr.
    vi.stubGlobal('isSecureContext', false);
    vi.stubGlobal('crypto', { getRandomValues: crypto.getRandomValues.bind(crypto), randomUUID: () => { throw new Error('contexte non sûr'); } });
});
afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    useSessionOSStore.setState(avant as never);
});

/** L'image chargée à sa taille réelle (4 000 × 2 000), affichée à 800 × 400. */
function chargerLImage() {
    const img = document.querySelector('[data-regle-de-la-tablette] img') as HTMLImageElement;
    Object.defineProperty(img, 'naturalWidth', { value: 4000 });
    Object.defineProperty(img, 'naturalHeight', { value: 2000 });
    img.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 400, right: 800, bottom: 400, x: 0, y: 0, toJSON: () => ({}) });
    fireEvent.load(img);
    return img;
}

describe('la règle de la tablette (C21)', () => {
    it('une carte calée : deux touchers donnent la distance et la bande du jeu du personnage', () => {
        render(<HubAtlasViewer map={carte(calee)} onClose={vi.fn()} characterId="pj-nel" />);
        expect(screen.getByText('Selon le jeu de Nel Varga')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: /Mesurer/ }));
        expect(screen.getByText('Touchez deux points de la carte')).toBeTruthy();

        const img = chargerLImage();
        // 240 px affichés = 1 200 px réels = 24 cases = 36 m.
        fireEvent.click(img, { clientX: 0, clientY: 100 });
        expect(document.querySelector('[data-libelle-de-la-regle]')).toBeNull();
        fireEvent.click(img, { clientX: 240, clientY: 100 });
        expect(document.querySelector('[data-libelle-de-la-regle]')?.textContent).toBe('36 m — Moyenne (−2)');

        // Un troisième toucher recommence.
        fireEvent.click(img, { clientX: 400, clientY: 200 });
        expect(document.querySelector('[data-libelle-de-la-regle]')).toBeNull();
        expect(document.querySelectorAll('[data-point-de-la-regle]')).toHaveLength(1);
    });

    it('Échap range la règle sans fermer la carte', () => {
        const onClose = vi.fn();
        render(<HubAtlasViewer map={carte(calee)} onClose={onClose} characterId="pj-nel" />);
        fireEvent.click(screen.getByRole('button', { name: /Mesurer/ }));
        expect(document.querySelector('[data-regle-de-la-tablette]')).not.toBeNull();
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(document.querySelector('[data-regle-de-la-tablette]')).toBeNull();
        expect(onClose).not.toHaveBeenCalled();
        expect(screen.getByText('Le pont C.')).toBeTruthy();
    });

    it('sans échelle, ou avec une échelle abîmée, la règle n’est pas offerte', () => {
        render(<HubAtlasViewer map={carte()} onClose={vi.fn()} characterId="pj-nel" />);
        expect(screen.queryByRole('button', { name: /Mesurer/ })).toBeNull();
        cleanup();
        render(<HubAtlasViewer map={carte({ caseEnPixels: 'beaucoup' })} onClose={vi.fn()} characterId="pj-nel" />);
        expect(screen.queryByRole('button', { name: /Mesurer/ })).toBeNull();
    });

    it('sans personnage, la règle mesure avec les portées par défaut et le dit', () => {
        render(<HubAtlasViewer map={carte(calee)} onClose={vi.fn()} />);
        expect(screen.getByText('Portées par défaut')).toBeTruthy();
    });
});
