// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import MapCanvas from './MapCanvas';
import { BarreEnJeu } from './MapControls';
import PlayerMapCanvas from './PlayerMapCanvas';
import { useMapStore } from '../useMapStore';
import { useMapUIStore } from '../useMapUIStore';
import { useSessionOSStore } from '../../session/store';
import type { EchelleDeCarte } from '../echelle/echelle';
import type { TacticalConfig } from '../../../types/drivers';

/**
 * **La règle de mesure du meneur** — chantier « L'échelle des cartes et les portées des
 * pilotes », T14 (C10). Le libellé vient de `porteeEntre`, comme au pupitre et au Cortex.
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

let piloteAvant: unknown;
const PILOTE_COC = { tactical: COC };
beforeEach(() => {
    piloteAvant = useSessionOSStore.getState().getActiveDriver;
    useSessionOSStore.setState({ getActiveDriver: () => PILOTE_COC } as never);
    useMapStore.setState({
        mapUrl: null, echelle: calee, gridSize: 50, tokens: [], propositionDEchelle: null,
        mapWidth: 2000, mapHeight: 1000, isGridEnabled: false, projectionTarget: null, projectedMesure: null,
    } as never);
    useMapUIStore.setState({ regleActive: false, traitDeLaRegle: null, calageEnCours: false, traitDeCalage: null, currentTool: 'move_token', cerclesActifs: false, selectedTokenId: null });
});
afterEach(() => {
    cleanup();
    useSessionOSStore.setState({ getActiveDriver: piloteAvant } as never);
});

const libelle = () => document.querySelector('[data-libelle-de-la-regle]')?.textContent ?? null;

describe('la règle de mesure (C10)', () => {
    it('un trait de 1 200 px sur une carte à 1,5 m la case : « 36 m — Moyenne (−2) »', () => {
        render(<MapCanvas />);
        act(() => {
            useMapUIStore.getState().setRegleActive(true);
            useMapUIStore.getState().setTraitDeLaRegle({ a: { x: 0, y: 0 }, b: { x: 1200, y: 0 } });
        });
        expect(libelle()).toBe('36 m — Moyenne (−2)');
    });

    it('carte sans échelle : des cases, aucune portée', () => {
        useMapStore.setState({ echelle: { ...calee, valeurDUneCase: null, provenance: { taille: 'calee', valeur: 'inconnue' } } } as never);
        render(<MapCanvas />);
        act(() => {
            useMapUIStore.getState().setRegleActive(true);
            useMapUIStore.getState().setTraitDeLaRegle({ a: { x: 0, y: 0 }, b: { x: 1200, y: 0 } });
        });
        expect(libelle()).toBe('24 cases · carte sans échelle : aucune portée');
    });

    it('le geste : appuyer sur un pion, tirer, relâcher — le bout s’aimante au pion', () => {
        useMapStore.setState({ tokens: [{ id: 'p1', name: 'Nel', x: 100, y: 100, size: 1, avatar: '' }] } as never);
        const { container } = render(<MapCanvas />);
        act(() => useMapUIStore.getState().setRegleActive(true));
        const toile = container.firstElementChild as HTMLElement;
        fireEvent.pointerDown(toile, { button: 0, clientX: 110, clientY: 95 });
        fireEvent.pointerMove(toile, { clientX: 700, clientY: 100 });
        fireEvent.pointerUp(toile, { clientX: 700, clientY: 100 });
        expect(useMapUIStore.getState().traitDeLaRegle?.a).toEqual({ x: 100, y: 100 });
        expect(useMapUIStore.getState().traitDeLaRegle?.b.x).not.toBe(100);
        expect(libelle()).toBeTruthy();
    });

    it('sans la règle en main, le pointeur ne trace rien', () => {
        const { container } = render(<MapCanvas />);
        const toile = container.firstElementChild as HTMLElement;
        fireEvent.pointerDown(toile, { button: 0, clientX: 10, clientY: 10 });
        fireEvent.pointerUp(toile, { clientX: 600, clientY: 10 });
        expect(useMapUIStore.getState().traitDeLaRegle).toBeNull();
    });

    it('Échap pose la règle et efface le trait', () => {
        render(<MapCanvas />);
        act(() => {
            useMapUIStore.getState().setRegleActive(true);
            useMapUIStore.getState().setTraitDeLaRegle({ a: { x: 0, y: 0 }, b: { x: 1200, y: 0 } });
        });
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(useMapUIStore.getState().regleActive).toBe(false);
        expect(libelle()).toBeNull();
    });

    it('le bouton « Règle » de la barre la prend et la pose', () => {
        render(<BarreEnJeu />);
        const bouton = screen.getByRole('button', { name: /Règle/ });
        fireEvent.click(bouton);
        expect(useMapUIStore.getState().regleActive).toBe(true);
        expect(bouton.getAttribute('aria-pressed')).toBe('true');
        fireEvent.click(bouton);
        expect(useMapUIStore.getState().regleActive).toBe(false);
    });
});

describe('les cercles de portée du pion choisi (C15)', () => {
    const NEL = { id: 'p1', name: 'Nel', x: 500, y: 400, size: 1, avatar: '' };
    const rayons = () => [...document.querySelectorAll('[data-cercles-de-portee] circle')].map(c => Math.round(Number(c.getAttribute('r'))));

    it('jeu en mètres, carte calée : un cercle par bande, au bon rayon, nommé', () => {
        useMapStore.setState({ tokens: [NEL] } as never);
        render(<MapCanvas />);
        act(() => useMapUIStore.setState({ cerclesActifs: true, selectedTokenId: 'p1' }));
        // 1 case = 50 px = 1,5 m : 1 m, 15 m, 50 m, 100 m.
        expect(rayons()).toEqual([33, 500, 1667, 3333]);
        const textes = [...document.querySelectorAll('[data-cercles-de-portee] text')].map(n => n.textContent);
        expect(textes).toEqual(['Contact', 'Courte', 'Moyenne', 'Longue', 'Extrême']);
    });

    it('sans pion choisi, pas de cercles', () => {
        useMapStore.setState({ tokens: [NEL] } as never);
        render(<MapCanvas />);
        act(() => useMapUIStore.setState({ cerclesActifs: true, selectedTokenId: null }));
        expect(document.querySelector('[data-cercles-de-portee]')).toBeNull();
    });

    it('carte sans échelle : pas de cercles, le pion dit pourquoi', () => {
        useMapStore.setState({ tokens: [NEL], echelle: { ...calee, valeurDUneCase: null, provenance: { taille: 'calee', valeur: 'inconnue' } } } as never);
        render(<MapCanvas />);
        act(() => useMapUIStore.setState({ cerclesActifs: true, selectedTokenId: 'p1' }));
        expect(document.querySelector('[data-cercles-de-portee]')).toBeNull();
        expect(document.querySelector('[data-cercles-impossibles]')?.textContent).toBe('carte sans échelle : aucune portée');
    });

    it('jeu à zones : pas de cercles', () => {
        // Un pilote constant, comme celui que rend le vrai `getActiveDriver` (rangé, pas reconstruit).
        const alien = { tactical: { ...COC, mesure: 'zones' as const } };
        useSessionOSStore.setState({ getActiveDriver: () => alien } as never);
        useMapStore.setState({ tokens: [NEL] } as never);
        render(<MapCanvas />);
        act(() => useMapUIStore.setState({ cerclesActifs: true, selectedTokenId: 'p1' }));
        expect(document.querySelector('[data-cercles-de-portee]')).toBeNull();
        expect(document.querySelector('[data-cercles-impossibles]')?.textContent).toBe('jeu à zones : la portée se choisit au pupitre');
    });

    it('le bouton « Cercles » les prend et les retire ; Échap les retire', () => {
        // Échap est écouté par la toile, montée à côté de la barre comme dans Map-OS.
        render(<><MapCanvas /><BarreEnJeu /></>);
        fireEvent.click(screen.getByRole('button', { name: /Cercles/ }));
        expect(useMapUIStore.getState().cerclesActifs).toBe(true);
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(useMapUIStore.getState().cerclesActifs).toBe(false);
    });
});

/*
 * **T18 (C22) — la règle et les cercles du meneur au Player Hub et à la projection.** Map-OS
 * écrit ce qu'il montre dans `projectedMesure` tant que la carte est projetée ; la table le
 * dessine avec le même dessin.
 */
describe('la règle et les cercles du meneur, vus par la table (C22)', () => {
    const NEL = { id: 'p1', name: 'Nel', x: 500, y: 400, size: 1, avatar: '' };
    const tracer = () => act(() => {
        useMapUIStore.getState().setRegleActive(true);
        useMapUIStore.getState().setTraitDeLaRegle({ a: { x: 0, y: 0 }, b: { x: 1200, y: 0 } });
    });

    it('carte projetée : la règle part avec son texte, et s’en va quand on la pose', () => {
        useMapStore.setState({ projectionTarget: 'hub' } as never);
        render(<MapCanvas />);
        tracer();
        expect(useMapStore.getState().projectedMesure).toEqual({
            regle: { a: { x: 0, y: 0 }, b: { x: 1200, y: 0 }, texte: '36 m — Moyenne (−2)' }, cercles: null,
        });
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(useMapStore.getState().projectedMesure).toBeNull();
    });

    it('carte projetée : les cercles du pion choisi partent avec leurs rayons', () => {
        useMapStore.setState({ projectionTarget: 'hub', tokens: [NEL] } as never);
        render(<MapCanvas />);
        act(() => useMapUIStore.setState({ cerclesActifs: true, selectedTokenId: 'p1' }));
        const cercles = useMapStore.getState().projectedMesure?.cercles;
        expect(cercles?.centre).toEqual({ x: 500, y: 400 });
        expect(cercles?.cercles.map(c => Math.round(c.rayonEnPixels))).toEqual([33, 500, 1667, 3333]);
        expect(cercles?.auDela).toBe('Extrême');
    });

    it('carte non projetée : rien ne part ; projetée ensuite, la règle suit', () => {
        render(<MapCanvas />);
        tracer();
        expect(useMapStore.getState().projectedMesure).toBeNull();
        act(() => useMapStore.setState({ projectionTarget: 'monitor' } as never));
        expect(useMapStore.getState().projectedMesure?.regle?.texte).toBe('36 m — Moyenne (−2)');
    });

    it('Map-OS quitté : la règle disparaît de la table', () => {
        useMapStore.setState({ projectionTarget: 'hub' } as never);
        const { unmount } = render(<MapCanvas />);
        tracer();
        expect(useMapStore.getState().projectedMesure).not.toBeNull();
        unmount();
        expect(useMapStore.getState().projectedMesure).toBeNull();
    });

    it('la table dessine la règle et les cercles reçus, et plus rien quand ils s’en vont', () => {
        // jsdom n'a pas d'observateur de taille ; la toile de la table en pose un.
        vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
        render(<PlayerMapCanvas />);
        act(() => useMapStore.setState({
            projectedMesure: {
                regle: { a: { x: 0, y: 0 }, b: { x: 1200, y: 0 }, texte: '36 m — Moyenne (−2)' },
                cercles: { centre: { x: 500, y: 400 }, cercles: [{ category: 'Courte', label: 'Courte', rayonEnPixels: 500 }], auDela: 'Extrême' },
            },
        } as never));
        expect(libelle()).toBe('36 m — Moyenne (−2)');
        expect([...document.querySelectorAll('[data-cercles-de-portee] text')].map(n => n.textContent)).toEqual(['Courte', 'Extrême']);
        act(() => useMapStore.setState({ projectedMesure: null } as never));
        expect(libelle()).toBeNull();
        expect(document.querySelector('[data-cercles-de-portee]')).toBeNull();
        vi.unstubAllGlobals();
    });
});
