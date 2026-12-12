// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SectionTactique } from './SectionTactique';
import { useCombatStore } from '../combat/useCombatStore';
import { useSessionOSStore } from '../session/useSessionOSStore';
import { porteeEntre } from '../map/echelle/porteeEntre';
import type { EchelleDeCarte } from '../map/echelle/echelle';
import type { MapToken } from '../map/types';
import type { GameDriver, TacticalConfig } from '../../types/drivers';

/**
 * **Le pupitre : distance réelle, choix de la bande, choix de l'arme** — chantier « L'échelle
 * des cartes et les portées des pilotes », T16 (C11, C13, C20). La portée vient de
 * `porteeEntre`, comme la règle et le Cortex ; le modificateur ne s'applique que par le bouton.
 */

const BANDES = {
    contact: { label: 'Contact', maxUnits: 1, modifier: 0 },
    courte: { label: 'Courte', maxUnits: 15, modifier: 0 },
    moyenne: { label: 'Moyenne', maxUnits: 50, modifier: -2 },
    longue: { label: 'Longue', maxUnits: 100, modifier: -4 },
    extreme: { label: 'Extrême', maxUnits: 200, modifier: -8 },
};
const COC: TacticalConfig = { useTacticalAI: true, mesure: 'distance', uniteDeDistance: 'm', ranges: BANDES };
const ZONES: TacticalConfig = { useTacticalAI: true, mesure: 'zones', uniteDeDistance: 'zones', ranges: BANDES };
/** À la manière de BRP : portée de base, double, quadruple, lue sur la fiche du tireur. */
const BRP: TacticalConfig = {
    useTacticalAI: true, mesure: 'arme', uniteDeDistance: 'mètres',
    armes: { noms: 'armes_noms', portees: 'armes_portees' },
    ranges: {
        contact: { label: 'au contact', maxUnits: 1, modifier: 0 },
        courte: { label: 'portée de base', maxUnits: 0, modifier: 0, multipleDeLaPortee: 1 },
        moyenne: { label: "jusqu'au double", maxUnits: 0, modifier: -20, multipleDeLaPortee: 2 },
        longue: { label: "jusqu'au quadruple", maxUnits: 0, modifier: -40, multipleDeLaPortee: 4 },
        extreme: { label: 'au-delà', maxUnits: 0, modifier: -80, multipleDeLaPortee: 8 },
    },
} as TacticalConfig;
const pilote = (tactical: TacticalConfig) => ({ tactical }) as unknown as GameDriver;

/** 50 px la case, 1,5 m la case : 1 m = 33,3 px. */
const calee: EchelleDeCarte = {
    caseEnPixels: 50, decalage: { x: 0, y: 0 }, valeurDUneCase: 1.5, unite: 'm',
    provenance: { taille: 'calee', valeur: 'calee' }, acceptee: true,
};
const aMetres = (m: number) => (m / 1.5) * 50;

const pion = (id: string, x: number, lien?: string): MapToken =>
    ({ id, name: id, x, y: 0, size: 1, avatar: '', linkedCombatantId: lien }) as unknown as MapToken;

let combatAvant: unknown;
let sessionAvant: { players: unknown; entities: unknown };
beforeEach(() => {
    combatAvant = useCombatStore.getState().combatants;
    sessionAvant = { players: useSessionOSStore.getState().players, entities: useSessionOSStore.getState().entities };
    useCombatStore.setState({
        combatants: [
            { id: 'c-nel', name: 'Nel', sourcePlayerId: 'pj-nel' },
            { id: 'c-goule', name: 'Goule', sourceEntityId: 'e-goule' },
        ],
    } as never);
    useSessionOSStore.setState({
        players: [{
            id: 'joueur-1', name: 'Joueur', characters: [{
                id: 'pj-nel', name: 'Nel',
                sheetData: { armes_noms: 'Fusil\nArc\nPistolet', armes_portees: '50 m\nCourte\n15 m' },
            }],
        }],
        entities: [{ id: 'e-goule', name: 'Goule', sheetData: {} }],
    } as never);
});
afterEach(() => {
    cleanup();
    useCombatStore.setState({ combatants: combatAvant } as never);
    useSessionOSStore.setState(sessionAvant as never);
});

function monter(tactical: TacticalConfig, tokens: MapToken[], cibleId = 'b') {
    const setModifier = vi.fn();
    const props = {
        tokens, attaquantId: tokens[0].id, setAttaquantId: vi.fn(), cibleId, setCibleId: vi.fn(),
        gridSize: 50, echelle: calee, driver: pilote(tactical), setModifier,
    };
    const rendu = render(<SectionTactique {...props} />);
    return { setModifier, rendu, props };
}

const texte = (selecteur: string) => document.querySelector(selecteur)?.textContent ?? null;

describe('un jeu à distance fixe : la distance réelle et sa bande', () => {
    it('36 m sur la carte : « Portée : Moyenne », et −2 ne s’applique qu’au clic', () => {
        const { setModifier } = monter(COC, [pion('a', 0), pion('b', 1200)]);
        expect(texte('[data-distance]')).toBe('36 m');
        expect(texte('[data-bande]')).toBe('Portée : Moyenne');
        expect(setModifier).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: '−2' }));
        expect(setModifier).toHaveBeenCalledWith(-2);
    });

    it('la même bande que porteeEntre, à toutes les distances (C11)', () => {
        for (const metres of [1, 10, 15.1, 49, 51, 99, 150, 300]) {
            const tokens = [pion('a', 0), pion('b', aMetres(metres))];
            const attendu = porteeEntre(tokens[0], tokens[1], { echelle: calee, gridSize: 50, tactical: COC, arme: null });
            monter(COC, tokens);
            expect(texte('[data-bande]')).toBe(`Portée : ${attendu.bande!.label}`);
            cleanup();
        }
    });
});

describe('un jeu à zones : le meneur choisit la bande (C13)', () => {
    it('les bandes du jeu se proposent ; rien ne s’applique avant le choix', () => {
        const { setModifier } = monter(ZONES, [pion('a', 0), pion('b', 1200)]);
        expect(texte('[data-portee-du-pupitre]')).toContain('Ce jeu compte en zones : choisissez la portée');
        expect(texte('[data-distance]')).toBe('Distance sur la carte : 36 m');
        expect(screen.queryByRole('button', { name: '−2' })).toBeNull();

        const moyenne = screen.getByRole('button', { name: /^Moyenne/ });
        fireEvent.click(moyenne);
        expect(moyenne.getAttribute('aria-pressed')).toBe('true');
        expect(setModifier).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: '−2' }));
        expect(setModifier).toHaveBeenCalledWith(-2);
    });

    it('une autre cible : le choix d’avant ne vaut plus', () => {
        const tokens = [pion('a', 0), pion('b', 1200), pion('c', 600)];
        const { rendu, props } = monter(ZONES, tokens);
        fireEvent.click(screen.getByRole('button', { name: /^Longue/ }));
        expect(screen.getByRole('button', { name: /^Longue/ }).getAttribute('aria-pressed')).toBe('true');
        rendu.rerender(<SectionTactique {...props} cibleId="c" />);
        expect(screen.getByRole('button', { name: /^Longue/ }).getAttribute('aria-pressed')).toBe('false');
        expect(screen.queryByRole('button', { name: '−4' })).toBeNull();
    });
});

describe('un jeu à portée d’arme : l’arme de la fiche du tireur (C20)', () => {
    const choisir = (nom: string) => {
        const liste = screen.getByTitle('Arme') as HTMLSelectElement;
        const option = Array.from(liste.options).find(o => o.textContent === nom)!;
        fireEvent.change(liste, { target: { value: option.value } });
    };

    it('la liste des armes vient de la fiche du personnage derrière le pion', () => {
        monter(BRP, [pion('a', 0, 'c-nel'), pion('b', aMetres(80))]);
        const liste = screen.getByTitle('Arme') as HTMLSelectElement;
        expect(Array.from(liste.options).map(o => o.textContent))
            .toEqual(['Choisir l\'arme…', 'Fusil', 'Arc', 'Pistolet', 'Taper la portée…']);
        // Sans arme choisie : les bandes du jeu sont à choisir.
        expect(texte('[data-portee-du-pupitre]')).toContain('Sans arme choisie : choisissez la portée');
    });

    it('une portée lisible donne la bande et son modificateur', () => {
        const { setModifier } = monter(BRP, [pion('a', 0, 'c-nel'), pion('b', aMetres(80))]);
        choisir('Fusil');
        expect(texte('[data-portee-du-pupitre]')).toContain('Portée lue sur la fiche : 50 m');
        expect(texte('[data-bande]')).toBe("Portée : jusqu'au double");
        fireEvent.click(screen.getByRole('button', { name: '−20' }));
        expect(setModifier).toHaveBeenCalledWith(-20);
    });

    it('une portée illisible : la saisie de secours, et la portée tapée donne la bande', () => {
        monter(BRP, [pion('a', 0, 'c-nel'), pion('b', aMetres(80))]);
        choisir('Arc');
        expect(texte('[data-saisie-de-la-portee]')).toContain('Portée illisible sur la fiche');
        expect(document.querySelector('[data-bande]')).toBeNull();
        fireEvent.change(screen.getByLabelText('Portée de base'), { target: { value: '50' } });
        expect(texte('[data-bande]')).toBe("Portée : jusqu'au double");
    });

    it('au-delà de ce que l’arme porte : hors de portée, aucun modificateur', () => {
        const { setModifier } = monter(BRP, [pion('a', 0, 'c-nel'), pion('b', aMetres(500))]);
        choisir('Fusil');
        expect(texte('[data-portee-du-pupitre]')).toContain('Hors de portée de l\'arme');
        expect(document.querySelector('[data-bande]')).toBeNull();
        expect(setModifier).not.toHaveBeenCalled();
    });

    it('un autre tireur : l’arme et la portée tapée d’avant ne valent plus', () => {
        const tokens = [pion('a', 0, 'c-nel'), pion('b', aMetres(80)), pion('g', 300, 'c-goule')];
        const { rendu, props } = monter(BRP, tokens);
        choisir('Fusil');
        expect(texte('[data-bande]')).toBe("Portée : jusqu'au double");
        rendu.rerender(<SectionTactique {...props} attaquantId="g" />);
        expect(document.querySelector('[data-bande]')).toBeNull();
        expect((screen.getByLabelText('Portée de base') as HTMLInputElement).value).toBe('');
        rendu.rerender(<SectionTactique {...props} attaquantId="a" />);
        expect((screen.getByTitle('Arme') as HTMLSelectElement).value).toBe('');
    });

    it('une fiche sans arme : la portée de base se tape', () => {
        monter(BRP, [pion('a', 0, 'c-goule'), pion('b', aMetres(80))]);
        expect(texte('[data-saisie-de-la-portee]')).toContain('Aucune arme sur la fiche : tapez la portée de base');
        fireEvent.change(screen.getByLabelText('Portée de base'), { target: { value: '100' } });
        expect(texte('[data-bande]')).toBe('Portée : portée de base');
    });
});
