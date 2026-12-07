import { describe, expect, it } from 'vitest';
import { famillesLisibles, migrerLHorloge, VERSION_DE_L_HORLOGE } from './migrationDeLHorloge';

/**
 * § 331, C8 : un réglage enregistré avant le 07/12/2026 se relit sans rien
 * révéler de ce qui était caché.
 */
describe("la reprise des réglages d'avant la séparation de l'horloge et du minuteur", () => {
    const jauges = [
        { id: 'a', name: 'Alerte', totalSegments: 8, filledSegments: 3 },
        { id: 'b', name: 'Secret', totalSegments: 4, filledSegments: 1, vueParLesJoueurs: false },
    ];

    it('un minuteur à la place de l’heure : l’heure revient, cachée ; le minuteur reste montré', () => {
        const repris = migrerLHorloge({ mode: 'timer', isClockProjected: true, tensions: jauges }, 0);
        expect(repris).toMatchObject({ mode: 'realtime', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(repris).not.toHaveProperty('isClockProjected');
        expect(repris.tensions).toEqual(jauges);
    });

    it('un interrupteur éteint cache l’horloge, le minuteur et referme chaque jauge', () => {
        const repris = migrerLHorloge({ mode: 'static', isClockProjected: false, tensions: jauges }, 0);
        expect(repris).toMatchObject({ mode: 'static', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: false });
        expect((repris.tensions as { vueParLesJoueurs?: boolean }[]).map(j => j.vueParLesJoueurs)).toEqual([false, false]);
    });

    it('un interrupteur allumé, ou absent (défaut d’avant), montre l’horloge et le minuteur', () => {
        for (const ancien of [{ mode: 'fantasy', isClockProjected: true }, { mode: 'fantasy' }]) {
            expect(migrerLHorloge(ancien, 0)).toMatchObject({ mode: 'fantasy', horlogeVueParLesJoueurs: true, minuteurVuParLesJoueurs: true });
        }
    });

    it('un mode inconnu retombe sur le temps réel ; un état vide ne fait pas tomber le démarrage', () => {
        expect(migrerLHorloge({ mode: 'hidden' }, 0).mode).toBe('realtime');
        expect(migrerLHorloge(undefined, 0)).toMatchObject({ mode: 'realtime' });
    });

    it('un réglage déjà repris n’est pas retouché', () => {
        const actuel = { mode: 'static', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true, instruments: { horloge: 'gousset', minuteur: null } };
        expect(migrerLHorloge(actuel, VERSION_DE_L_HORLOGE)).toEqual(actuel);
    });

    /* T4 — version 2 : le choix de la famille. */
    it('avant la version 2, tout instrument est automatique', () => {
        expect(migrerLHorloge({ mode: 'static', horlogeVueParLesJoueurs: true, minuteurVuParLesJoueurs: true }, 1).instruments)
            .toEqual({ horloge: null, minuteur: null });
        expect(migrerLHorloge({ mode: 'timer' }, 0).instruments).toEqual({ horloge: null, minuteur: null });
    });

    it('un choix illisible redevient automatique, sans faire tomber l’ouverture', () => {
        expect(migrerLHorloge({ instruments: { horloge: 'hologramme', minuteur: 'terminal' } }, VERSION_DE_L_HORLOGE).instruments)
            .toEqual({ horloge: null, minuteur: 'terminal' });
        expect(famillesLisibles('abîmé')).toEqual({ horloge: null, minuteur: null });
    });
});
