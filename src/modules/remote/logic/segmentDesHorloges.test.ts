import { describe, expect, it } from 'vitest';
import { useClockStore } from '../../../store/useClockStore';
import { segmentDesHorloges } from './segmentDesHorloges';
import { lireDonneesDuHub } from '../lectureDuHub';

describe('la première connexion reçoit la même horloge que les changements', () => {
    it('porte le mode statique, son thème et les deux visibilités', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(), mode: 'static', timestamp: 1234, theme: 'oldstyle', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(segment).toMatchObject({ mode: 'static', timestamp: 1234, theme: 'oldstyle', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
    });
    it('porte le libellé et la durée du minuteur, à côté de l’heure', () => {
        expect(segmentDesHorloges({ ...useClockStore.getState(), mode: 'realtime', timerLabel: 'Relais', timerDuration: 120, timerRemaining: 65, timerIsRunning: true }))
            .toMatchObject({ mode: 'realtime', timerLabel: 'Relais', timerDuration: 120, timerRemaining: 65, timerIsRunning: true });
    });
    it('retire la jauge réservée au meneur', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(), tensions: [
            { id: 'public', name: 'Public', totalSegments: 4, filledSegments: 1, vueParLesJoueurs: true },
            { id: 'secret', name: 'Secret', totalSegments: 4, filledSegments: 2, vueParLesJoueurs: false },
        ] });
        expect(segment.tensions.map(c => c.id)).toEqual(['public']);
    });
    /*
      ⭐ L'envoi et le contrôle à la réception changent ensemble : un champ ajouté
      d'un seul côté est rejeté en silence (dossier § 331, § 0).
    */
    it('la tablette accepte ce que le meneur envoie, et refuse l’ancien mode minuteur', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(), horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(lireDonneesDuHub({ clock: JSON.parse(JSON.stringify(segment)) })?.clock)
            .toMatchObject({ horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(lireDonneesDuHub({ clock: { mode: 'timer' } })).toBeNull();
    });

    /*
      § 331, T9 (08/12/2026) : le choix du meneur tel qu'il est, la famille du
      jeu et le disque des aspects ; la tablette résout l'instrument elle-même.
    */
    it('porte le choix des instruments, la famille du jeu et le disque', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(),
            instruments: { horloge: null, minuteur: 'solaire' }, familleDeLaCampagne: 'sablier', disqueDesAspects: 6 });
        const lu = lireDonneesDuHub({ clock: JSON.parse(JSON.stringify(segment)) })?.clock;
        expect(lu).toMatchObject({ instruments: { horloge: null, minuteur: 'solaire' }, familleDeLaCampagne: 'sablier', disqueDesAspects: 6 });
    });
    it('refuse une famille inconnue ou un disque hors de la roue', () => {
        expect(lireDonneesDuHub({ clock: { instruments: { horloge: 'rouleaux', minuteur: null } } })).toBeNull();
        expect(lireDonneesDuHub({ clock: { familleDeLaCampagne: 'pixi' } })).toBeNull();
        expect(lireDonneesDuHub({ clock: { disqueDesAspects: 12 } })).toBeNull();
        expect(lireDonneesDuHub({ clock: { disqueDesAspects: 'aucun', familleDeLaCampagne: null } })?.clock)
            .toEqual({ disqueDesAspects: 'aucun', familleDeLaCampagne: null });
    });
});
