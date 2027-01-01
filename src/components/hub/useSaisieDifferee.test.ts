import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSaisieDifferee } from './useSaisieDifferee';

/** **La saisie de la tablette, envoyée après une pause** — Nephilim, 2026-10-18. */
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('une saisie de la tablette', () => {
    it('ne part qu’une fois, après la pause de frappe, avec la dernière valeur', () => {
        const envoyer = vi.fn();
        const { result } = renderHook(() => useSaisieDifferee(envoyer, {}));
        act(() => { result.current.saisir('pastlives_0_name', 'Aè'); });
        act(() => { result.current.saisir('pastlives_0_name', 'Aède'); });
        expect(result.current.brouillons.pastlives_0_name).toBe('Aède');
        expect(envoyer).not.toHaveBeenCalled();
        act(() => { vi.advanceTimersByTime(700); });
        expect(envoyer).toHaveBeenCalledTimes(1);
        expect(envoyer).toHaveBeenCalledWith('pastlives_0_name', 'Aède');
    });

    it('un Sort choisi part entier, son NI en nombre, et chaque brouillon s’efface au retour (Warhammer, 01/01/2027)', () => {
        const envoyer = vi.fn();
        const { result, rerender } = renderHook(({ fiche }) => useSaisieDifferee(envoyer, fiche), { initialProps: { fiche: {} as Record<string, unknown> } });
        act(() => { result.current.saisir('sort_1', 'Carreau'); result.current.saisir('sort_1_ni', 4); result.current.saisir('sort_1_cible', '1'); });
        act(() => { vi.advanceTimersByTime(700); });
        expect(envoyer.mock.calls).toEqual([['sort_1', 'Carreau'], ['sort_1_ni', 4], ['sort_1_cible', '1']]);
        rerender({ fiche: { sort_1: 'Carreau', sort_1_ni: 4, sort_1_cible: '1' } });
        expect(result.current.brouillons).toEqual({});
    });

    it('part tout de suite à la fermeture', () => {
        const envoyer = vi.fn();
        const { result, unmount } = renderHook(() => useSaisieDifferee(envoyer, {}));
        act(() => { result.current.saisir('incarnations_0_era', 'Le Déluge'); });
        unmount();
        expect(envoyer).toHaveBeenCalledWith('incarnations_0_era', 'Le Déluge');
    });

    it('envoie avec la dernière fonction reçue, après la pause comme à la fermeture (06/12/2026)', () => {
        const premier = vi.fn(), dernier = vi.fn();
        const { result, rerender, unmount } = renderHook(({ envoyer }) => useSaisieDifferee(envoyer, {}), { initialProps: { envoyer: premier } });
        act(() => { result.current.saisir('vecu', 'Aède'); });
        rerender({ envoyer: dernier });
        act(() => { vi.advanceTimersByTime(700); });
        expect(dernier).toHaveBeenCalledWith('vecu', 'Aède');
        act(() => { result.current.saisir('epoque', 'Le Déluge'); });
        unmount();
        expect(dernier).toHaveBeenCalledWith('epoque', 'Le Déluge');
        expect(premier).not.toHaveBeenCalled();
        expect(dernier).toHaveBeenCalledTimes(2);
    });

    it('le brouillon s’efface quand la fiche du meneur porte la valeur', () => {
        const envoyer = vi.fn();
        const { result, rerender } = renderHook(({ fiche }) => useSaisieDifferee(envoyer, fiche), { initialProps: { fiche: {} as Record<string, unknown> } });
        act(() => { result.current.saisir('pastlives_0_name', 'Aède'); });
        act(() => { vi.advanceTimersByTime(700); });
        rerender({ fiche: { pastlives_0_name: 'Aède' } });
        expect(result.current.brouillons).toEqual({});
    });
});
