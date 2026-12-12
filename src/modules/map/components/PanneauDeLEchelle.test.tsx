// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PanneauDeLEchelle } from './PanneauDeLEchelle';
import { useMapStore } from '../useMapStore';
import { useMapUIStore } from '../useMapUIStore';
import { cleDeLaCarte } from '../echelle/registreDesEchelles';
import type { EchelleDeCarte } from '../echelle/echelle';
import type { ImageDeLaCarte } from '../echelle/lectureDeLImage';

/**
 * **Le panneau « Échelle de la carte »** — chantier « L'échelle des cartes et les portées des
 * pilotes », T12 (C3, C5, C6). Accepter range l'échelle ; ne pas accepter ne range rien.
 */

const lireLImage = vi.fn<(adresse: string) => Promise<ImageDeLaCarte | null>>(async () => null);
vi.mock('../echelle/lectureDeLImage', () => ({ lireLImageDeLaCarte: (a: string) => lireLImage(a) }));

const CARTE = 'http://exemple.test/station.png';

const proposee: EchelleDeCarte = {
    caseEnPixels: 70,
    decalage: { x: 12, y: 0 },
    valeurDUneCase: 1.5,
    unite: 'm',
    provenance: { taille: 'grille-reperee', valeur: 'genre' },
    acceptee: false,
};

const carte = () => useMapStore.getState();
const rangee = () => carte().echellesDesCartes[cleDeLaCarte(CARTE)];

beforeEach(() => {
    lireLImage.mockReset();
    lireLImage.mockResolvedValue(null);
    useMapStore.setState({
        mapUrl: CARTE,
        mapName: 'station',
        isVideo: false,
        gridSize: 50,
        echellesDesCartes: {},
        echelle: null,
        propositionDEchelle: { mapUrl: CARTE, echelle: proposee },
        projectionTarget: null,
    } as never);
    useMapUIStore.setState({ calageEnCours: false, traitDeCalage: null });
});
afterEach(() => cleanup());

describe('une proposition attend l’accord du meneur (C5)', () => {
    it('elle se lit, avec « supposé », et rien n’est rangé ni appliqué', () => {
        render(<PanneauDeLEchelle />);
        const montree = document.querySelector('[data-echelle-montree="proposition"]')!;
        expect(montree.textContent).toContain('Grille repérée : 70 px, décalée de 12 × 0 px');
        expect(montree.textContent).toContain('Genre de la carte → 1 case = 1,5 m');
        expect(montree.textContent).toContain('supposé');
        expect(screen.getByText('Source : grille repérée · genre de carte')).toBeTruthy();
        expect(rangee()).toBeUndefined();
        expect(carte().gridSize).toBe(50);
    });

    it('« Accepter » range l’échelle de la carte et pose la grille', () => {
        render(<PanneauDeLEchelle />);
        fireEvent.click(screen.getByRole('button', { name: 'Accepter' }));
        expect(rangee()).toEqual({ ...proposee, acceptee: true });
        expect(carte().gridSize).toBe(70);
        expect(carte().propositionDEchelle).toBeNull();
        expect(document.querySelector('[data-echelle-montree="rangee"]')).toBeTruthy();
    });

    it('« Plus tard » écarte la proposition sans rien ranger', () => {
        render(<PanneauDeLEchelle />);
        fireEvent.click(screen.getByRole('button', { name: 'Plus tard' }));
        expect(carte().propositionDEchelle).toBeNull();
        expect(carte().echellesDesCartes).toEqual({});
        expect(carte().gridSize).toBe(50);
    });

    it('« Sans échelle » se range comme une décision : la grille reste, la valeur part', () => {
        render(<PanneauDeLEchelle />);
        fireEvent.click(screen.getByRole('button', { name: 'Sans échelle' }));
        expect(rangee()).toMatchObject({ caseEnPixels: 50, valeurDUneCase: null, acceptee: true });
        expect(carte().propositionDEchelle).toBeNull();
        expect(screen.getByRole('button', { name: 'Sans échelle' }).hasAttribute('disabled')).toBe(true);
    });

    it('sans carte, pas de panneau', () => {
        useMapStore.setState({ mapUrl: null, propositionDEchelle: null } as never);
        render(<PanneauDeLEchelle />);
        expect(document.querySelector('[data-panneau-echelle]')).toBeNull();
    });
});

describe('corriger au pixel près (C6)', () => {
    it('« + » ajoute un pixel à la proposition, et c’est l’accord du meneur', () => {
        render(<PanneauDeLEchelle />);
        fireEvent.click(screen.getByRole('button', { name: 'Corriger' }));
        fireEvent.click(screen.getByRole('button', { name: 'Un pixel de plus' }));
        expect(rangee()).toMatchObject({ caseEnPixels: 71, provenance: { taille: 'a-la-main', valeur: 'genre' }, acceptee: true });
        expect(carte().gridSize).toBe(71);
        fireEvent.click(screen.getByRole('button', { name: 'Un pixel de moins' }));
        expect(carte().gridSize).toBe(70);
    });

    it('la taille, le décalage et la valeur se tapent ; une valeur à la française se lit', () => {
        useMapStore.setState({ propositionDEchelle: null } as never);
        render(<PanneauDeLEchelle />);
        fireEvent.click(screen.getByRole('button', { name: 'Corriger' }));
        fireEvent.change(screen.getByLabelText('Taille de case (px)'), { target: { value: '63' } });
        expect(carte().gridSize).toBe(63);
        fireEvent.change(screen.getByLabelText('Décalage X (px)'), { target: { value: '7' } });
        fireEvent.change(screen.getByLabelText("Valeur d'une case"), { target: { value: '2,5' } });
        fireEvent.change(screen.getByLabelText('Unité'), { target: { value: 'pieds' } });
        expect(rangee()).toMatchObject({
            caseEnPixels: 63, decalage: { x: 7, y: 0 }, valeurDUneCase: 2.5, unite: 'pieds',
            provenance: { taille: 'a-la-main', valeur: 'a-la-main' },
        });
    });

    it('une taille vide ou nulle ne range rien', () => {
        useMapStore.setState({ propositionDEchelle: null } as never);
        render(<PanneauDeLEchelle />);
        fireEvent.click(screen.getByRole('button', { name: 'Corriger' }));
        fireEvent.change(screen.getByLabelText('Taille de case (px)'), { target: { value: '' } });
        fireEvent.change(screen.getByLabelText('Taille de case (px)'), { target: { value: '0' } });
        expect(carte().echellesDesCartes).toEqual({});
        expect(carte().gridSize).toBe(50);
    });
});

describe('caler par un trait (C3)', () => {
    it('un trait de 350 px déclaré long de 7,5 m sur des cases de 70 px : 1 case = 1,5 m, calée', () => {
        render(<PanneauDeLEchelle />);
        fireEvent.click(screen.getByRole('button', { name: /Caler par un trait/ }));
        expect(useMapUIStore.getState().calageEnCours).toBe(true);
        expect(screen.getByRole('button', { name: 'Caler' }).hasAttribute('disabled')).toBe(true);

        // Le trait est tiré sur la carte (MapCanvas).
        act(() => useMapUIStore.getState().setTraitDeCalage({ a: { x: 100, y: 100 }, b: { x: 310, y: 380 } }));
        expect(screen.getByText('Trait : 350 px')).toBeTruthy();
        fireEvent.change(screen.getByLabelText('Ce trait mesure'), { target: { value: '7,5' } });
        fireEvent.click(screen.getByRole('button', { name: 'Caler' }));

        expect(rangee()).toMatchObject({
            caseEnPixels: 70, valeurDUneCase: 1.5, unite: 'm',
            provenance: { taille: 'grille-reperee', valeur: 'calee' }, acceptee: true,
        });
        expect(useMapUIStore.getState().calageEnCours).toBe(false);
        expect(useMapUIStore.getState().traitDeCalage).toBeNull();
    });

    it('Échap abandonne le calage sans rien ranger', () => {
        render(<PanneauDeLEchelle />);
        fireEvent.click(screen.getByRole('button', { name: /Caler par un trait/ }));
        act(() => useMapUIStore.getState().setTraitDeCalage({ a: { x: 0, y: 0 }, b: { x: 350, y: 0 } }));
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(useMapUIStore.getState().calageEnCours).toBe(false);
        expect(carte().echellesDesCartes).toEqual({});
    });
});

describe('la proposition se cherche au chargement de la carte', () => {
    it('une carte jamais vue, nommée « taverne_30x20 », large de 2100 px : 70 px proposés', async () => {
        lireLImage.mockResolvedValue({ largeur: 2100, hauteur: 1400, grille: null });
        useMapStore.setState({ mapName: 'taverne_30x20', propositionDEchelle: null } as never);
        render(<PanneauDeLEchelle />);
        await waitFor(() => expect(carte().propositionDEchelle?.echelle).toMatchObject({
            caseEnPixels: 70, provenance: { taille: 'nom-du-fichier' }, acceptee: false,
        }));
        expect(lireLImage).toHaveBeenCalledWith(CARTE);
        expect(carte().echellesDesCartes).toEqual({});
    });

    it('une échelle que le meneur a décidée ne fait rien chercher', async () => {
        const decidee = { ...proposee, acceptee: true };
        useMapStore.setState({ echelle: decidee, propositionDEchelle: null } as never);
        render(<PanneauDeLEchelle />);
        await new Promise(r => setTimeout(r, 20));
        expect(lireLImage).not.toHaveBeenCalled();
        expect(carte().propositionDEchelle).toBeNull();
    });
});
