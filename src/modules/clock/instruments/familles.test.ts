import { describe, expect, it } from 'vitest';
import { FAMILLES_D_INSTRUMENTS, estUneFamille, resoudreLInstrument } from './familles';

/** § 331, T3 — C1 : la résolution et le neutre. */
describe('la famille qui dessine un instrument', () => {
    it('huit familles, dont le neutre', () => {
        expect(FAMILLES_D_INSTRUMENTS).toHaveLength(8);
        expect(estUneFamille('neutre')).toBe(true);
        expect(estUneFamille('lcars')).toBe(false);
    });

    it('le choix du meneur passe avant la famille du jeu', () => {
        expect(resoudreLInstrument({ choix: 'gousset', familleDuJeu: 'terminal', theme: 'modern' }))
            .toEqual({ famille: 'gousset', origine: 'choix' });
    });

    it('sans choix, la famille du jeu actif', () => {
        expect(resoudreLInstrument({ familleDuJeu: 'sablier', theme: 'modern' }))
            .toEqual({ famille: 'sablier', origine: 'jeu' });
    });

    it('ni choix ni jeu : le neutre, dessiné avec le thème historique', () => {
        expect(resoudreLInstrument({ theme: 'oldstyle' }))
            .toEqual({ famille: 'neutre', origine: 'neutre', themeHistorique: 'oldstyle' });
    });

    it('une valeur inconnue ne bloque rien : elle est ignorée', () => {
        expect(resoudreLInstrument({ choix: 'hologramme', familleDuJeu: 'console', theme: 'modern' }))
            .toEqual({ famille: 'console', origine: 'jeu' });
        expect(resoudreLInstrument({ choix: 42, familleDuJeu: null, theme: 'cyberpunk' }))
            .toEqual({ famille: 'neutre', origine: 'neutre', themeHistorique: 'cyberpunk' });
    });

    it('un choix explicite du neutre garde le thème historique', () => {
        expect(resoudreLInstrument({ choix: 'neutre', familleDuJeu: 'solaire', theme: 'modern' }))
            .toEqual({ famille: 'neutre', origine: 'choix', themeHistorique: 'modern' });
    });
});
