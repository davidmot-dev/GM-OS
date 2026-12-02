import { describe, it, expect } from 'vitest';
import { gabaritComplet, gabaritsComplets } from './gabaritsComplets';
import type { SheetTemplate } from '../../../data/defaultSheetTemplates';

/**
 * Ce que ces tests protègent : **un modèle de fiche sans sections faisait
 * tomber tout le tableau de bord** au démarrage (Pendragon, 2026-12-02,
 * `TemplateDashboard.tsx:427`, « reading 'reduce' »). La Forge garde exprès un
 * modèle sans sections quand l'IA n'en rend pas ; c'est au magasin de lui
 * donner des tableaux vides, pour que les soixante lecteurs n'aient pas à s'en
 * garder un par un.
 */
const base = { id: 'tpl-1', name: 'Pendragon', emoji: '🛡️' };

describe('gabaritComplet', () => {
    it('donne un tableau vide à un modèle sans sections', () => {
        const g = gabaritComplet({ ...base } as unknown as SheetTemplate);
        expect(g.sections).toEqual([]);
        // Le calcul exact qui plantait dans l'atelier.
        expect(g.sections.reduce((n, s) => n + s.fields.length, 0)).toBe(0);
    });

    it('donne un tableau vide à une section sans champs, sans toucher aux autres', () => {
        const pleine = { id: 'a', label: 'A', fields: [{ id: 'x', label: 'X', type: 'text' }] };
        const g = gabaritComplet({ ...base, sections: [pleine, { id: 'b', label: 'B' }] } as unknown as SheetTemplate);
        expect(g.sections[0]).toBe(pleine);
        expect(g.sections[1]).toEqual({ id: 'b', label: 'B', fields: [] });
    });

    it("écarte une entrée qui n'est pas une section plutôt que de l'inventer", () => {
        const g = gabaritComplet({ ...base, sections: [null, { id: 'a', label: 'A', fields: [] }] } as unknown as SheetTemplate);
        expect(g.sections.map(s => s.id)).toEqual(['a']);
    });

    it('rend le même objet quand rien ne manque', () => {
        const g = { ...base, sections: [{ id: 'a', label: 'A', fields: [] }] } as SheetTemplate;
        expect(gabaritComplet(g)).toBe(g);
    });
});

describe('gabaritsComplets', () => {
    it('rend la même liste quand tous les modèles sont complets', () => {
        const liste = [{ ...base, sections: [] }] as SheetTemplate[];
        expect(gabaritsComplets(liste)).toBe(liste);
    });

    it("répare le seul modèle abîmé d'une liste", () => {
        const sain = { ...base, id: 'sain', sections: [] } as SheetTemplate;
        const liste = [sain, { ...base, id: 'abime' }] as unknown as SheetTemplate[];
        const r = gabaritsComplets(liste);
        expect(r).not.toBe(liste);
        expect(r[0]).toBe(sain);
        expect(r[1].sections).toEqual([]);
    });

    it('rend une liste vide pour une base sans modèles', () => {
        expect(gabaritsComplets(undefined)).toEqual([]);
    });
});
