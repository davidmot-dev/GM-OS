import { describe, expect, it } from 'vitest';
import { disqueLisible, famillesLisibles, migrerLHorloge, VERSION_DE_L_HORLOGE } from './migrationDeLHorloge';

/**
 * Â§ 331, C8 : un rÃ©glage enregistrÃ© avant le 07/12/2026 se relit sans rien
 * rÃ©vÃ©ler de ce qui Ã©tait cachÃ©.
 */
describe("la reprise des rÃ©glages d'avant la sÃ©paration de l'horloge et du minuteur", () => {
    const jauges = [
        { id: 'a', name: 'Alerte', totalSegments: 8, filledSegments: 3 },
        { id: 'b', name: 'Secret', totalSegments: 4, filledSegments: 1, vueParLesJoueurs: false },
    ];

    it('un minuteur Ã  la place de lâ€™heure : lâ€™heure revient, cachÃ©e ; le minuteur reste montrÃ©', () => {
        const repris = migrerLHorloge({ mode: 'timer', isClockProjected: true, tensions: jauges }, 0);
        expect(repris).toMatchObject({ mode: 'realtime', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(repris).not.toHaveProperty('isClockProjected');
        expect(repris.tensions).toEqual(jauges);
    });

    it('un interrupteur Ã©teint cache lâ€™horloge, le minuteur et referme chaque jauge', () => {
        const repris = migrerLHorloge({ mode: 'static', isClockProjected: false, tensions: jauges }, 0);
        expect(repris).toMatchObject({ mode: 'static', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: false });
        expect((repris.tensions as { vueParLesJoueurs?: boolean }[]).map(j => j.vueParLesJoueurs)).toEqual([false, false]);
    });

    it('un interrupteur allumÃ©, ou absent (dÃ©faut dâ€™avant), montre lâ€™horloge et le minuteur', () => {
        for (const ancien of [{ mode: 'fantasy', isClockProjected: true }, { mode: 'fantasy' }]) {
            expect(migrerLHorloge(ancien, 0)).toMatchObject({ mode: 'fantasy', horlogeVueParLesJoueurs: true, minuteurVuParLesJoueurs: true });
        }
    });

    it('un mode inconnu retombe sur le temps rÃ©el ; un Ã©tat vide ne fait pas tomber le dÃ©marrage', () => {
        expect(migrerLHorloge({ mode: 'hidden' }, 0).mode).toBe('realtime');
        expect(migrerLHorloge(undefined, 0)).toMatchObject({ mode: 'realtime' });
    });

    it('un rÃ©glage dÃ©jÃ  repris nâ€™est pas retouchÃ©', () => {
        const actuel = { mode: 'static', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true, instruments: { horloge: 'gousset', minuteur: null }, disqueDesAspects: 'heure' };
        expect(migrerLHorloge(actuel, VERSION_DE_L_HORLOGE)).toEqual(actuel);
    });

    /* T4 â€” version 2 : le choix de la famille. */
    it('avant la version 2, tout instrument est automatique', () => {
        expect(migrerLHorloge({ mode: 'static', horlogeVueParLesJoueurs: true, minuteurVuParLesJoueurs: true }, 1).instruments)
            .toEqual({ horloge: null, minuteur: null });
        expect(migrerLHorloge({ mode: 'timer' }, 0).instruments).toEqual({ horloge: null, minuteur: null });
    });

    it('un choix illisible redevient automatique, sans faire tomber lâ€™ouverture', () => {
        expect(migrerLHorloge({ instruments: { horloge: 'hologramme', minuteur: 'terminal' } }, VERSION_DE_L_HORLOGE).instruments)
            .toEqual({ horloge: null, minuteur: 'terminal' });
        expect(famillesLisibles('abÃ®mÃ©')).toEqual({ horloge: null, minuteur: null });
    });

    /* T6 â€” version 3 : le disque des aspects de la roue draconique. */
    it('avant la version 3, le disque suit lâ€™heure en cours ; un rÃ©glage abÃ®mÃ© aussi', () => {
        expect(migrerLHorloge({ instruments: { horloge: 'astrolabe', minuteur: null } }, 2).disqueDesAspects).toBe('heure');
        expect(migrerLHorloge({ disqueDesAspects: 5 }, VERSION_DE_L_HORLOGE).disqueDesAspects).toBe(5);
        expect(migrerLHorloge({ disqueDesAspects: 'aucun' }, VERSION_DE_L_HORLOGE).disqueDesAspects).toBe('aucun');
        for (const abime of [12, -1, 2.5, 'Serpent', null]) expect(disqueLisible(abime)).toBe('heure');
    });
});
